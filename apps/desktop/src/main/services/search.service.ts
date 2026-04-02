import type { SearchCandidatesInput, SearchResult } from '@shared/types';
import { CandidateRepository } from '../repositories/candidate-repository';

export class SearchService {
    constructor(private readonly candidateRepository: CandidateRepository) { }

    search(input: SearchCandidatesInput): SearchResult[] {
        const limit = input.limit ?? 20;
        const normalizedQuery = input.query.trim();
        const candidates = this.candidateRepository.search(this.toFtsQuery(normalizedQuery), limit);

        return candidates.map((candidate) => ({
            candidate,
            score: this.calculateScore(candidate.summary, normalizedQuery),
            reasons: this.buildReasons(candidate.summary, normalizedQuery),
        }));
    }

    private toFtsQuery(query: string): string {
        return query
            .split(/\s+/)
            .filter(Boolean)
            .map((token) => `${token}*`)
            .join(' OR ');
    }

    private calculateScore(summary: string, query: string): number {
        if (!query) {
            return 0;
        }

        const lowerSummary = summary.toLowerCase();
        const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
        const matched = tokens.filter((token) => lowerSummary.includes(token)).length;
        return Number((matched / Math.max(tokens.length, 1)).toFixed(2));
    }

    private buildReasons(summary: string, query: string): string[] {
        const lowerSummary = summary.toLowerCase();
        return query
            .split(/\s+/)
            .filter(Boolean)
            .filter((token) => lowerSummary.includes(token.toLowerCase()))
            .map((token) => `命中关键词: ${token}`);
    }
}
