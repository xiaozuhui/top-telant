import type { ImportResumeResult, ResumeFileType } from '@shared/types';
import { AppError } from '@shared/errors';
import { basename, extname } from 'node:path';
import { promises as fs } from 'node:fs';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { CandidateRepository } from '../repositories/candidate-repository';

const SKILL_DICTIONARY = [
    'javascript',
    'typescript',
    'react',
    'electron',
    'node.js',
    'node',
    'go',
    'python',
    'java',
    'kubernetes',
    'docker',
    'mysql',
    'postgresql',
    'redis',
    'flink',
    'spark',
    'microservice',
    '微服务',
    '分布式',
];

const TITLE_KEYWORDS = ['工程师', '开发', '后端', '前端', '全栈', '架构师', '产品经理'];

export class ResumeImportService {
    constructor(private readonly candidateRepository: CandidateRepository) { }

    async importFiles(filePaths: string[]): Promise<ImportResumeResult> {
        const imported = [] as ImportResumeResult['imported'];
        const failed = [] as ImportResumeResult['failed'];

        for (const filePath of filePaths) {
            try {
                const fileType = this.detectFileType(filePath);
                const rawText = await this.extractText(filePath, fileType);
                const sanitizedText = this.sanitizeText(rawText);

                if (!sanitizedText.trim()) {
                    throw new AppError('PARSE_TEXT_EMPTY', '简历解析后没有得到可用文本');
                }

                imported.push(
                    this.candidateRepository.create({
                        ...this.extractStructuredData(sanitizedText),
                        rawText,
                        sanitizedText,
                        filePath,
                        fileName: basename(filePath),
                        fileType,
                    }),
                );
            } catch (error) {
                failed.push({
                    filePath,
                    message: error instanceof Error ? error.message : '导入失败',
                });
            }
        }

        return { imported, failed };
    }

    private detectFileType(filePath: string): ResumeFileType {
        const extension = extname(filePath).toLowerCase();

        if (extension === '.pdf') {
            return 'pdf';
        }

        if (extension === '.docx') {
            return 'docx';
        }

        if (extension === '.md' || extension === '.markdown') {
            return 'md';
        }

        if (extension === '.txt') {
            return 'txt';
        }

        throw new AppError('IMPORT_UNSUPPORTED_FILE', `暂不支持的文件类型: ${extension}`);
    }

    private async extractText(filePath: string, fileType: ResumeFileType): Promise<string> {
        if (fileType === 'pdf') {
            const buffer = await fs.readFile(filePath);
            const result = await pdfParse(buffer);
            return result.text;
        }

        if (fileType === 'docx') {
            const result = await mammoth.extractRawText({ path: filePath });
            return result.value;
        }

        return fs.readFile(filePath, 'utf-8');
    }

    private sanitizeText(rawText: string): string {
        return rawText
            .replace(/\r/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .replace(/[ \t]{2,}/g, ' ')
            .trim();
    }

    private extractStructuredData(text: string) {
        const lowerText = text.toLowerCase();
        const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
        const phoneMatch = text.match(/(?:\+?86[- ]?)?1[3-9]\d{9}/);
        const nameLine = text.split('\n').find((line) => line.trim().length >= 2 && line.trim().length <= 12);
        const skills = SKILL_DICTIONARY.filter((skill) => lowerText.includes(skill.toLowerCase())).map((skill) => ({
            skillName: skill,
            normalizedSkillName: skill.toLowerCase(),
            evidence: `命中关键词: ${skill}`,
        }));
        const title = TITLE_KEYWORDS.find((keyword) => text.includes(keyword)) ?? null;

        return {
            name: nameLine ?? null,
            email: emailMatch?.[0] ?? null,
            phone: phoneMatch?.[0] ?? null,
            location: this.extractLocation(text),
            currentTitle: title,
            summary: this.buildSummary(text, skills.map((skill) => skill.skillName), title),
            skills,
            experiences: [
                {
                    companyName: null,
                    title,
                    description: text.slice(0, 400),
                    industry: this.detectIndustry(lowerText),
                },
            ],
        };
    }

    private extractLocation(text: string): string | null {
        const knownLocations = ['北京', '上海', '深圳', '广州', '杭州', '成都'];
        return knownLocations.find((location) => text.includes(location)) ?? null;
    }

    private detectIndustry(lowerText: string): string | null {
        if (lowerText.includes('金融')) return '金融';
        if (lowerText.includes('电商')) return '电商';
        if (lowerText.includes('saas')) return 'SaaS';
        if (lowerText.includes('ai')) return 'AI';
        return null;
    }

    private buildSummary(text: string, skills: string[], title: string | null): string {
        const intro = text.slice(0, 180).replace(/\n/g, ' ');
        const fragments = [title, skills.length > 0 ? `技能: ${skills.slice(0, 6).join('、')}` : null, intro].filter(Boolean);
        return fragments.join(' | ');
    }
}
