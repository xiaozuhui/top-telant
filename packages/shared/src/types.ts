export type ResumeFileType = 'pdf' | 'docx' | 'md' | 'txt';

export interface Candidate {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    currentTitle: string | null;
    summary: string;
    skills: CandidateSkill[];
    experiences: CandidateExperience[];
    createdAt: string;
    updatedAt: string;
}

export interface CandidateSkill {
    id: string;
    candidateId: string;
    skillName: string;
    normalizedSkillName: string;
    proficiency: number | null;
    evidence: string | null;
}

export interface CandidateExperience {
    id: string;
    candidateId: string;
    companyName: string | null;
    title: string | null;
    startDate: string | null;
    endDate: string | null;
    description: string | null;
    industry: string | null;
}

export interface SearchResult {
    candidate: Candidate;
    score: number;
    reasons: string[];
}

export interface AppSettings {
    dataDirectory: string;
    keepResumeCopy: boolean;
    localModelEnabled: boolean;
}

export interface ImportResumeInput {
    filePaths: string[];
}

export interface ImportResumeResult {
    imported: Candidate[];
    failed: Array<{
        filePath: string;
        message: string;
    }>;
}

export interface SearchCandidatesInput {
    query: string;
    limit?: number;
}
