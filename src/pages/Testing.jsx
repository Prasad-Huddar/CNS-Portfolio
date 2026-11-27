import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { CheckCircle2, AlertCircle, ShieldAlert, Activity, FileCheck2 } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import AnimatedCounter from '../components/AnimatedCounter';
import { useTheme } from '../context/ThemeContext';
import {
  TEST_SUMMARY,
  PHASE_BREAKDOWN,
  OFFICIAL_TEST_CASES,
  AUDIT_FIXES,
} from '../data/testing';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-xl px-3.5 py-2.5 text-xs">
      <div className="font-semibold theme-text">{label || payload[0].name}</div>
      <div className="font-mono theme-accent mt-0.5">
        Reported Passed: {payload[0].value}
      </div>
    </div>
  );
}

export default function Testing() {
  const { isDark } = useTheme();
  const gridColor = isDark ? '#1E293B' : '#CBD5E1';
  const axisColor = isDark ? '#94A3B8' : '#475569';

  return (
    <PageTransition
      title="Testing & Results"
      description="Reported pytest audit metrics (84 passed, 0 failed), ten official CNS test cases (T01–T10), fifteen simulated attack scenarios, and testing accuracy disclosures."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        <SectionHeading
          eyebrow="Verification & Audit Metrics"
          title="Testing and Evaluation Dashboard"
          description="Summary of the reported automated pytest suites across Phase 1, Phase 2, and the Independent Audit, alongside the ten official CNS test cases and fifteen controlled attack simulations."
        />

        <div className="glass-card rounded-2xl p-5 theme-badge-warning border theme-border flex items-start gap-3.5">
          <AlertCircle className="w-5 h-5 theme-warning shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm theme-text-sec leading-relaxed">
            <span className="font-semibold theme-warning">Provenance & Accuracy Note: </span>
            {TEST_SUMMARY.disclaimer}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono theme-text-muted uppercase">Total Reported Tests</div>
            <div className="text-4xl font-bold font-display theme-text mt-2">
              <AnimatedCounter value={TEST_SUMMARY.total} />
            </div>
            <div className="text-xs theme-accent font-mono mt-2">Source: {TEST_SUMMARY.sourceFile}</div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono theme-text-muted uppercase">Reported Passed</div>
            <div className="text-4xl font-bold font-display theme-success mt-2">
              <AnimatedCounter value={TEST_SUMMARY.passed} />
            </div>
            <div className="text-xs theme-success font-mono mt-2">100% of reported suite</div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono theme-text-muted uppercase">Reported Failed</div>
            <div className="text-4xl font-bold font-display theme-text mt-2">
              <AnimatedCounter value={TEST_SUMMARY.failed} />
            </div>
            <div className="text-xs theme-text-muted font-mono mt-2">0 failures reported</div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono theme-text-muted uppercase">Attack Scenarios Simulated</div>
            <div className="text-4xl font-bold font-display theme-accent-violet mt-2">
              <AnimatedCounter value={TEST_SUMMARY.attackSimulations} />
            </div>
            <div className="text-xs theme-text-muted font-mono mt-2">
              + {TEST_SUMMARY.officialCases} official CNS test cases
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold font-display theme-text">
                  Reported Tests Passed by Phase
                </h3>
                <p className="text-xs theme-text-muted mt-0.5">
                  tests/test_app.py · tests/test_crypto.py · tests/test_audit.py
                </p>
              </div>
              <Activity className="w-5 h-5 theme-accent" />
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PHASE_BREAKDOWN} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="shortName" stroke={axisColor} fontSize={12} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={12} tickLine={false} domain={[0, 40]} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(2, 132, 199, 0.08)' }} />
                  <Bar dataKey="passed" radius={[8, 8, 0, 0]} maxBarSize={64}>
                    {PHASE_BREAKDOWN.map((entry) => (
                      <Cell key={entry.phase} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold font-display theme-text">
                Audit Distribution (84 Total)
              </h3>
              <p className="text-xs theme-text-muted mt-0.5">
                Proportional breakdown across the three reported test suites
              </p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PHASE_BREAKDOWN}
                    dataKey="passed"
                    nameKey="shortName"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {PHASE_BREAKDOWN.map((entry) => (
                      <Cell key={entry.phase} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 pt-2">
              {PHASE_BREAKDOWN.map((p) => {
                const pct = Math.round((p.passed / TEST_SUMMARY.total) * 100);
                return (
                  <div key={p.phase} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="theme-text-sec font-medium">{p.phase}</span>
                      <span className="font-mono theme-text-sec">
                        {p.passed} Passed ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full theme-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PHASE_BREAKDOWN.map((p) => (
            <div key={p.phase} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <code className="text-xs font-mono theme-accent">{p.file}</code>
                <span className="px-2.5 py-0.5 rounded-full theme-badge-success border theme-border text-[11px] font-mono">
                  {p.passed} Passed · {p.failed} Failed
                </span>
              </div>
              <h4 className="text-base font-bold font-display theme-text">{p.phase}</h4>
              <p className="text-xs theme-text-muted leading-relaxed">{p.scope}</p>
            </div>
          ))}
        </div>

        <section>
          <SectionHeading
            eyebrow="Official Evaluation Matrix"
            title="Ten Official CNS Test Cases (T01 – T10)"
            description="Functional, cryptographic, authorization, TLS certificate, and concurrency test cases documented in the project evaluation."
          />

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b theme-table-head text-xs font-mono uppercase tracking-wider theme-accent">
                    <th className="py-3.5 px-5">ID</th>
                    <th className="py-3.5 px-5">Test Case</th>
                    <th className="py-3.5 px-5">Expected Result</th>
                    <th className="py-3.5 px-5">Reported Evidence</th>
                    <th className="py-3.5 px-5">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y theme-border">
                  {OFFICIAL_TEST_CASES.map((tc) => (
                    <tr key={tc.id}>
                      <td className="py-3.5 px-5 font-mono font-bold theme-accent">{tc.id}</td>
                      <td className="py-3.5 px-5 font-semibold theme-text">{tc.name}</td>
                      <td className="py-3.5 px-5 theme-text-sec">{tc.expected}</td>
                      <td className="py-3.5 px-5 text-xs font-mono theme-text-muted">{tc.evidence}</td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full theme-badge-success border theme-border text-xs font-mono whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {tc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 theme-text font-display font-bold text-lg">
              <FileCheck2 className="w-5 h-5 theme-accent" />
              Reported Independent Audit Remediation
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm theme-text-sec">
              {AUDIT_FIXES.map((fix) => (
                <li key={fix} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 theme-success shrink-0 mt-0.5" />
                  <span>{fix}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 theme-text font-display font-bold text-lg">
              <ShieldAlert className="w-5 h-5 theme-accent-blue" />
              Wireshark & OWASP ZAP Scope
            </div>
            <div className="space-y-3 text-xs sm:text-sm theme-text-sec leading-relaxed">
              <p>
                <span className="theme-text font-semibold">Wireshark Inspection: </span>
                Capturing HTTPS traffic on the local development service (<code className="theme-accent">https://127.0.0.1:5443</code>) with display filter <code className="theme-accent">tls</code> confirms the TLS 1.3 handshake and encrypted application records rather than plaintext payloads.
              </p>
              <p>
                <span className="theme-text font-semibold">OWASP ZAP (Optional): </span>
                Described in project documentation as an optional web security assessment tool for headers and cookie checks. No completed OWASP ZAP scan report is claimed in this portfolio.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
