import type { Candidate } from '@shared/types';

interface CandidateListPageProps {
    candidates: Candidate[];
}

export function CandidateListPage({ candidates }: CandidateListPageProps) {
    return (
        <section className="panel">
            <div className="panel-header">
                <div>
                    <p className="eyebrow">Candidates</p>
                    <h2>候选人列表</h2>
                </div>
                <span className="count-badge">{candidates.length} 人</span>
            </div>
            <div className="candidate-list">
                {candidates.length === 0 ? <p className="empty-state">还没有候选人数据，先导入一份简历。</p> : null}
                {candidates.map((candidate) => (
                    <article className="candidate-card" key={candidate.id}>
                        <div className="candidate-card-header">
                            <div>
                                <h3>{candidate.name ?? '未识别姓名'}</h3>
                                <p>{candidate.currentTitle ?? '未识别岗位'}</p>
                            </div>
                            <span>{candidate.location ?? '位置未知'}</span>
                        </div>
                        <p className="summary">{candidate.summary}</p>
                        <div className="skill-row">
                            {candidate.skills.slice(0, 8).map((skill) => (
                                <span className="skill-tag" key={skill.id}>{skill.skillName}</span>
                            ))}
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
