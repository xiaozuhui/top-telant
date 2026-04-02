import type { SearchResult } from '@shared/types';
import { useState } from 'react';

interface SearchPageProps {
    onSearch: (query: string) => void | Promise<void>;
    results: SearchResult[];
}

export function SearchPage({ onSearch, results }: SearchPageProps) {
    const [query, setQuery] = useState('');

    return (
        <section className="panel">
            <div className="panel-header">
                <div>
                    <p className="eyebrow">Search</p>
                    <h2>自然语言搜索</h2>
                </div>
            </div>
            <div className="search-box">
                <input
                    className="search-input"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="例如：找 3 年 Go 经验的后端工程师"
                />
                <button className="primary-button" onClick={() => void onSearch(query)}>搜索</button>
            </div>
            <div className="results-grid">
                {results.length === 0 ? <p className="empty-state">输入查询后会在这里显示结果。</p> : null}
                {results.map((result) => (
                    <article className="result-card" key={result.candidate.id}>
                        <div className="candidate-card-header">
                            <div>
                                <h3>{result.candidate.name ?? '未识别姓名'}</h3>
                                <p>{result.candidate.currentTitle ?? '未识别岗位'}</p>
                            </div>
                            <strong>{Math.round(result.score * 100)}%</strong>
                        </div>
                        <p className="summary">{result.candidate.summary}</p>
                        <div className="reason-list">
                            {result.reasons.map((reason) => (
                                <span className="reason-chip" key={reason}>{reason}</span>
                            ))}
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
