import type { Candidate, CandidateExperience, CandidateSkill } from '@shared/types';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/client';

interface PersistCandidateInput {
    name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    currentTitle: string | null;
    summary: string;
    rawText: string;
    sanitizedText: string;
    filePath: string;
    fileName: string;
    fileType: string;
    skills: Array<{
        skillName: string;
        normalizedSkillName: string;
        evidence: string | null;
    }>;
    experiences: Array<{
        companyName: string | null;
        title: string | null;
        description: string | null;
        industry: string | null;
    }>;
}

export class CandidateRepository {
    private readonly db = getDatabase();

    list(): Candidate[] {
        const rows = this.db
            .prepare(
                `SELECT id, name, email, phone, location, current_title, summary, created_at, updated_at
         FROM candidates
         ORDER BY updated_at DESC`,
            )
            .all() as Array<Record<string, string | null>>;

        return rows.map((row) => this.hydrateCandidate(row));
    }

    findById(candidateId: string): Candidate | null {
        const row = this.db
            .prepare(
                `SELECT id, name, email, phone, location, current_title, summary, created_at, updated_at
         FROM candidates
         WHERE id = ?`,
            )
            .get(candidateId) as Record<string, string | null> | undefined;

        return row ? this.hydrateCandidate(row) : null;
    }

    search(query: string, limit: number): Candidate[] {
        const rows = this.db
            .prepare(
                `SELECT c.id, c.name, c.email, c.phone, c.location, c.current_title, c.summary, c.created_at, c.updated_at
         FROM candidate_search cs
         JOIN candidates c ON c.id = cs.candidate_id
         WHERE candidate_search MATCH ?
         ORDER BY rank
         LIMIT ?`,
            )
            .all(query, limit) as Array<Record<string, string | null>>;

        return rows.map((row) => this.hydrateCandidate(row));
    }

    create(input: PersistCandidateInput): Candidate {
        const candidateId = uuidv4();
        const resumeId = uuidv4();
        const now = new Date().toISOString();

        const transaction = this.db.transaction(() => {
            this.db
                .prepare(
                    `INSERT INTO candidates (
            id, name, email, phone, location, current_title, summary, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                )
                .run(
                    candidateId,
                    input.name,
                    input.email,
                    input.phone,
                    input.location,
                    input.currentTitle,
                    input.summary,
                    now,
                    now,
                );

            this.db
                .prepare(
                    `INSERT INTO resumes (
            id, candidate_id, file_path, file_name, file_type, raw_text, sanitized_text,
            parse_status, parse_version, imported_at, parsed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', 'v0', ?, ?)`,
                )
                .run(
                    resumeId,
                    candidateId,
                    input.filePath,
                    input.fileName,
                    input.fileType,
                    input.rawText,
                    input.sanitizedText,
                    now,
                    now,
                );

            const insertSkill = this.db.prepare(
                `INSERT INTO candidate_skills (
          id, candidate_id, skill_name, normalized_skill_name, proficiency, evidence
        ) VALUES (?, ?, ?, ?, ?, ?)`,
            );

            for (const skill of input.skills) {
                insertSkill.run(uuidv4(), candidateId, skill.skillName, skill.normalizedSkillName, null, skill.evidence);
            }

            const insertExperience = this.db.prepare(
                `INSERT INTO candidate_experiences (
          id, candidate_id, company_name, title, start_date, end_date, description, industry
        ) VALUES (?, ?, ?, ?, NULL, NULL, ?, ?)`,
            );

            for (const experience of input.experiences) {
                insertExperience.run(
                    uuidv4(),
                    candidateId,
                    experience.companyName,
                    experience.title,
                    experience.description,
                    experience.industry,
                );
            }

            this.db
                .prepare(`INSERT INTO candidate_search (candidate_id, content) VALUES (?, ?)`)
                .run(candidateId, [input.summary, input.sanitizedText, input.skills.map((skill) => skill.skillName).join(' ')].join(' '));
        });

        transaction();

        return this.findById(candidateId)!;
    }

    private hydrateCandidate(row: Record<string, string | null>): Candidate {
        return {
            id: String(row.id),
            name: row.name,
            email: row.email,
            phone: row.phone,
            location: row.location,
            currentTitle: row.current_title,
            summary: String(row.summary ?? ''),
            skills: this.getSkills(String(row.id)),
            experiences: this.getExperiences(String(row.id)),
            createdAt: String(row.created_at),
            updatedAt: String(row.updated_at),
        };
    }

    private getSkills(candidateId: string): CandidateSkill[] {
        return this.db
            .prepare(
                `SELECT id, candidate_id, skill_name, normalized_skill_name, proficiency, evidence
         FROM candidate_skills
         WHERE candidate_id = ?
         ORDER BY skill_name ASC`,
            )
            .all(candidateId)
            .map((row) => ({
                id: String((row as Record<string, unknown>).id),
                candidateId: String((row as Record<string, unknown>).candidate_id),
                skillName: String((row as Record<string, unknown>).skill_name),
                normalizedSkillName: String((row as Record<string, unknown>).normalized_skill_name),
                proficiency: ((row as Record<string, unknown>).proficiency as number | null) ?? null,
                evidence: ((row as Record<string, unknown>).evidence as string | null) ?? null,
            }));
    }

    private getExperiences(candidateId: string): CandidateExperience[] {
        return this.db
            .prepare(
                `SELECT id, candidate_id, company_name, title, start_date, end_date, description, industry
         FROM candidate_experiences
         WHERE candidate_id = ?
         ORDER BY rowid ASC`,
            )
            .all(candidateId)
            .map((row) => ({
                id: String((row as Record<string, unknown>).id),
                candidateId: String((row as Record<string, unknown>).candidate_id),
                companyName: ((row as Record<string, unknown>).company_name as string | null) ?? null,
                title: ((row as Record<string, unknown>).title as string | null) ?? null,
                startDate: ((row as Record<string, unknown>).start_date as string | null) ?? null,
                endDate: ((row as Record<string, unknown>).end_date as string | null) ?? null,
                description: ((row as Record<string, unknown>).description as string | null) ?? null,
                industry: ((row as Record<string, unknown>).industry as string | null) ?? null,
            }));
    }
}
