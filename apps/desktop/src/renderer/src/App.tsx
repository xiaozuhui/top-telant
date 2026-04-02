import { useEffect, useState } from 'react';
import type { Candidate, ImportResumeResult, SearchResult } from '@shared/types';
import { CandidateListPage } from './pages/CandidateListPage';
import { SearchPage } from './pages/SearchPage';

export function App() {
    const [version, setVersion] = useState('');
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [lastImportResult, setLastImportResult] = useState<ImportResumeResult | null>(null);

    useEffect(() => {
        void window.topTalent.app.getVersion().then(setVersion);
        void window.topTalent.candidates.list().then(setCandidates);
    }, []);

    const handleImport = async () => {
        const filePath = window.prompt('输入要导入的本地简历路径，多个文件用英文逗号分隔');
        if (!filePath) {
            return;
        }

        const result = await window.topTalent.resumes.importFiles(
            filePath
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
        );

        setLastImportResult(result);
        setCandidates(await window.topTalent.candidates.list());
    };

    const handleSearch = async (query: string) => {
        const results = await window.topTalent.search.query({ query, limit: 20 });
        setSearchResults(results);
    };

    return (
        <div className="shell">
            <aside className="sidebar">
                <div>
                    <p className="eyebrow">Top Talent</p>
                    <h1>HR 本地人才库</h1>
                    <p className="muted">本地导入、解析、检索。第一期不接云端。</p>
                </div>
                <button className="primary-button" onClick={handleImport}>导入简历</button>
                <div className="version-card">
                    <span>版本</span>
                    <strong>{version || '0.1.0'}</strong>
                </div>
                {lastImportResult ? (
                    <div className="status-card">
                        <strong>最近一次导入</strong>
                        <p>成功 {lastImportResult.imported.length} 份</p>
                        <p>失败 {lastImportResult.failed.length} 份</p>
                    </div>
                ) : null}
            </aside>
            <main className="content">
                <SearchPage onSearch={handleSearch} results={searchResults} />
                <CandidateListPage candidates={candidates} />
            </main>
        </div>
    );
}
