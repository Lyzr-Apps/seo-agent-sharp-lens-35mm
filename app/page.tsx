'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { FiHome, FiClock, FiSettings, FiSearch, FiChevronDown, FiChevronUp, FiChevronRight, FiCopy, FiCheck, FiX, FiAlertTriangle, FiAlertCircle, FiSend, FiDownload, FiMenu, FiTarget, FiLink, FiFileText, FiTag, FiTrendingUp, FiZap, FiActivity, FiLoader, FiCheckCircle, FiArrowLeft } from 'react-icons/fi'
import { HiOutlineSparkles, HiOutlineGlobeAlt, HiOutlineDocumentMagnifyingGlass, HiOutlineChatBubbleLeftRight } from 'react-icons/hi2'
import { TbSeo, TbReportSearch } from 'react-icons/tb'

// ============================================================
// CONSTANTS
// ============================================================
const SEO_AUDIT_COORDINATOR_ID = '699f3cdf491a682589955a64'
const RECOMMENDATION_REFINER_ID = '699f3ce0f13aaac966413e12'

// ============================================================
// TYPES
// ============================================================
interface CategoryScores {
  content: number
  keywords: number
  meta_tags: number
  internal_links: number
}

interface CriticalIssue {
  category: string
  issue: string
  impact: string
  fix: string
}

interface QuickWin {
  action: string
  expected_impact: string
  effort: string
}

interface ContentIssue {
  issue: string
  severity: string
  current_state: string
  recommendation: string
}

interface HeadingStructure {
  has_h1: boolean
  h1_count: number
  hierarchy_valid: boolean
  details: string
}

interface ContentQuality {
  word_count: number
  readability_score: string
  thin_content: boolean
  details: string
}

interface ContentAudit {
  score: number
  issues: ContentIssue[]
  heading_structure: HeadingStructure
  content_quality: ContentQuality
}

interface KeywordOpportunity {
  keyword: string
  search_volume: string
  difficulty: number
  opportunity_score: string
  current_usage: string
  search_intent: string
  recommendation: string
}

interface CompetitorKeyword {
  keyword: string
  competitor_url: string
  gap_type: string
}

interface KeywordResearch {
  primary_topic: string
  keyword_opportunities: KeywordOpportunity[]
  competitor_keywords: CompetitorKeyword[]
}

interface MetaTitle {
  title: string
  character_count: number
  primary_keyword: string
  notes: string
}

interface MetaDescription {
  description: string
  character_count: number
  includes_cta: boolean
  notes: string
}

interface CurrentMetaAnalysis {
  current_title: string
  current_description: string
  title_issues: string
  description_issues: string
}

interface MetaTags {
  meta_titles: MetaTitle[]
  meta_descriptions: MetaDescription[]
  current_meta_analysis: CurrentMetaAnalysis
}

interface InternalLink {
  direction: string
  source_page: string
  target_page: string
  suggested_anchor_text: string
  reason: string
}

interface SEOAuditReport {
  page_url: string
  overall_score: number
  grade: string
  category_scores: CategoryScores
  critical_issues: CriticalIssue[]
  quick_wins: QuickWin[]
  content_audit: ContentAudit
  keyword_research: KeywordResearch
  meta_tags: MetaTags
  internal_links: InternalLink[]
  summary: string
}

interface RefinedRecommendation {
  type: string
  content: string
  character_count: number
  rationale: string
}

interface RefinerResponse {
  refined_recommendations: RefinedRecommendation[]
  explanation: string
  additional_suggestions: string
}

interface StoredAudit {
  id: string
  url: string
  date: string
  score: number
  grade: string
  status: string
  data: SEOAuditReport
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  refinedData?: RefinerResponse | null
}

type ViewType = 'dashboard' | 'results' | 'detail'
type FilterTab = 'all' | 'content' | 'keywords' | 'meta' | 'links'
type SidebarNav = 'dashboard' | 'history' | 'settings'

// ============================================================
// SAMPLE DATA
// ============================================================
const SAMPLE_AUDIT: SEOAuditReport = {
  page_url: 'https://example.com/blog/seo-best-practices',
  overall_score: 72,
  grade: 'B',
  category_scores: { content: 78, keywords: 65, meta_tags: 80, internal_links: 58 },
  critical_issues: [
    { category: 'Content', issue: 'Missing H1 tag on page', impact: 'High - Search engines rely on H1 for topic understanding', fix: 'Add a single, keyword-rich H1 tag at the top of the content' },
    { category: 'Keywords', issue: 'Primary keyword not found in first 100 words', impact: 'Medium - Early keyword placement signals relevance', fix: 'Restructure the introduction to include the target keyword naturally' },
    { category: 'Internal Links', issue: 'No internal links pointing to this page', impact: 'High - Orphan pages receive less crawl priority', fix: 'Add contextual links from related blog posts and category pages' },
  ],
  quick_wins: [
    { action: 'Add alt text to 3 images missing descriptions', expected_impact: 'Improved image search visibility', effort: 'Low - 10 minutes' },
    { action: 'Update meta description to include a call-to-action', expected_impact: 'Higher click-through rate from SERPs', effort: 'Low - 5 minutes' },
    { action: 'Add schema markup for blog post', expected_impact: 'Rich snippets in search results', effort: 'Medium - 30 minutes' },
  ],
  content_audit: {
    score: 78,
    issues: [
      { issue: 'Thin content in section 3', severity: 'Warning', current_state: 'Section contains only 45 words', recommendation: 'Expand with practical examples and data points to reach 200+ words' },
      { issue: 'Missing image alt attributes', severity: 'Critical', current_state: '3 of 7 images lack alt text', recommendation: 'Add descriptive alt text with relevant keywords to all images' },
    ],
    heading_structure: { has_h1: false, h1_count: 0, hierarchy_valid: false, details: 'Page uses H2 as the first heading. H3 tags skip directly to H5 in section 4.' },
    content_quality: { word_count: 1247, readability_score: 'Grade 9 (Good)', thin_content: false, details: 'Content is well-structured but could benefit from more data-driven insights and internal examples.' },
  },
  keyword_research: {
    primary_topic: 'SEO Best Practices',
    keyword_opportunities: [
      { keyword: 'seo optimization tips', search_volume: '12,100/mo', difficulty: 45, opportunity_score: 'High', current_usage: 'Not used', search_intent: 'Informational', recommendation: 'Include in H2 heading and first paragraph' },
      { keyword: 'on-page seo checklist', search_volume: '8,400/mo', difficulty: 38, opportunity_score: 'High', current_usage: 'Mentioned once', search_intent: 'Informational', recommendation: 'Create a dedicated section with a visual checklist' },
      { keyword: 'improve search rankings', search_volume: '6,600/mo', difficulty: 52, opportunity_score: 'Medium', current_usage: 'Not used', search_intent: 'Transactional', recommendation: 'Use in meta description and conclusion CTA' },
    ],
    competitor_keywords: [
      { keyword: 'technical seo audit', competitor_url: 'https://competitor.com/seo-audit', gap_type: 'Missing' },
      { keyword: 'core web vitals', competitor_url: 'https://competitor.com/performance', gap_type: 'Underutilized' },
    ],
  },
  meta_tags: {
    meta_titles: [
      { title: 'SEO Best Practices: 15 Proven Tips to Boost Rankings | Example', character_count: 58, primary_keyword: 'SEO Best Practices', notes: 'Optimal length, includes number and benefit' },
      { title: 'Complete SEO Guide 2025: Expert Optimization Strategies', character_count: 54, primary_keyword: 'SEO Guide', notes: 'Alternative with year for freshness signal' },
    ],
    meta_descriptions: [
      { description: 'Discover 15 actionable SEO best practices that drive real results. From on-page optimization to keyword strategy, learn how to boost your search rankings today.', character_count: 158, includes_cta: true, notes: 'Includes CTA and number, within character limit' },
      { description: 'Master proven SEO strategies with our complete guide. Expert tips on content optimization, meta tags, and internal linking to improve your search visibility.', character_count: 155, includes_cta: false, notes: 'Comprehensive approach, slightly shorter' },
    ],
    current_meta_analysis: {
      current_title: 'Blog Post - Example Website',
      current_description: 'Read our latest blog post about SEO.',
      title_issues: 'Generic title lacks keywords, brand name improperly placed, no benefit statement',
      description_issues: 'Too short (36 chars), no keywords, no CTA, does not describe content value',
    },
  },
  internal_links: [
    { direction: 'inbound', source_page: '/blog/content-marketing-guide', target_page: '/blog/seo-best-practices', suggested_anchor_text: 'SEO optimization techniques', reason: 'Topically related content hub connection' },
    { direction: 'inbound', source_page: '/services/seo-consulting', target_page: '/blog/seo-best-practices', suggested_anchor_text: 'our SEO best practices guide', reason: 'Service page cross-reference builds authority' },
    { direction: 'outbound', source_page: '/blog/seo-best-practices', target_page: '/blog/technical-seo-audit', suggested_anchor_text: 'technical SEO audit process', reason: 'Supports topic cluster and user journey' },
  ],
  summary: 'The page shows solid content foundations but has critical gaps in heading structure and internal linking. The meta tags are significantly below standard, missing keywords and CTAs. Keyword optimization has room for improvement with several high-opportunity terms unused. Implementing the quick wins alone could boost the score by 10-15 points.',
}

// ============================================================
// LOADING MESSAGES
// ============================================================
const LOADING_MESSAGES = [
  'Analyzing page content...',
  'Evaluating heading structure...',
  'Researching keyword opportunities...',
  'Scanning meta tags...',
  'Mapping internal links...',
  'Generating recommendations...',
  'Compiling audit report...',
]

// ============================================================
// UTILITY: MARKDOWN RENDERER
// ============================================================
function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-[hsl(35,20%,90%)]">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-[hsl(35,20%,90%)]">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-[hsl(35,20%,90%)]">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-[hsl(35,20%,90%)]">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-[hsl(35,15%,55%)]">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-[hsl(35,15%,55%)]">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-[hsl(35,15%,55%)]">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ============================================================
// SCORE CIRCLE
// ============================================================
function ScoreCircle({ score, size = 120 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 80 ? 'hsl(120,50%,40%)' : score >= 60 ? 'hsl(36,60%,31%)' : 'hsl(0,63%,31%)'
  return (
    <svg width={size} height={size} className="flex-shrink-0">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(20,18%,16%)" strokeWidth="8" />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <text x="50%" y="50%" textAnchor="middle" dy="0.35em" fill="hsl(35,20%,90%)" fontSize={size / 3.5} fontWeight="600">{score}</text>
    </svg>
  )
}

// ============================================================
// CATEGORY BAR
// ============================================================
function CategoryBar({ label, score, icon }: { label: string; score: number; icon: React.ReactNode }) {
  const barColor = score >= 80 ? 'bg-green-600' : score >= 60 ? 'bg-[hsl(36,60%,31%)]' : 'bg-[hsl(0,63%,31%)]'
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-[hsl(35,20%,90%)]">
          {icon}
          <span className="font-sans">{label}</span>
        </div>
        <span className="font-mono text-[hsl(36,60%,31%)] font-semibold">{score}/100</span>
      </div>
      <div className="w-full h-2 bg-[hsl(20,18%,16%)] rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-1000 ease-out ${barColor}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

// ============================================================
// SEVERITY BADGE
// ============================================================
function SeverityBadge({ severity }: { severity: string }) {
  const normalized = severity?.toLowerCase() ?? ''
  if (normalized === 'critical' || normalized === 'high') {
    return <span className="inline-flex items-center px-2 py-0.5 text-xs font-sans font-medium rounded bg-[hsl(0,63%,31%)] text-[hsl(0,0%,98%)]">{severity}</span>
  }
  if (normalized === 'warning' || normalized === 'medium') {
    return <span className="inline-flex items-center px-2 py-0.5 text-xs font-sans font-medium rounded bg-[hsl(36,60%,31%)] text-[hsl(35,20%,95%)]">{severity}</span>
  }
  return <span className="inline-flex items-center px-2 py-0.5 text-xs font-sans font-medium rounded bg-[hsl(20,18%,15%)] text-[hsl(35,15%,55%)]">{severity}</span>
}

// ============================================================
// SKELETON LOADER
// ============================================================
function SkeletonLoader() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex gap-6">
        <div className="w-32 h-32 bg-[hsl(20,18%,15%)] rounded-full" />
        <div className="flex-1 space-y-3 py-4">
          <div className="h-6 bg-[hsl(20,18%,15%)] rounded w-48" />
          <div className="h-4 bg-[hsl(20,18%,15%)] rounded w-32" />
          <div className="h-4 bg-[hsl(20,18%,15%)] rounded w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-20 bg-[hsl(20,18%,15%)] rounded-lg" />
        ))}
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 bg-[hsl(20,18%,15%)] rounded-lg" />
        ))}
      </div>
    </div>
  )
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(20,30%,4%)] text-[hsl(35,20%,90%)]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-[hsl(35,15%,55%)] mb-4 text-sm font-sans">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-[hsl(36,60%,31%)] text-[hsl(35,20%,95%)] rounded-lg text-sm font-sans transition-colors hover:bg-[hsl(36,60%,36%)]">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function Page() {
  // -- Navigation & View State
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sidebarNav, setSidebarNav] = useState<SidebarNav>('dashboard')
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // -- Dashboard State
  const [urlInput, setUrlInput] = useState('')
  const [urlError, setUrlError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0)
  const [audits, setAudits] = useState<StoredAudit[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // -- Results View State
  const [currentAudit, setCurrentAudit] = useState<SEOAuditReport | null>(null)
  const [filterTab, setFilterTab] = useState<FilterTab>('all')
  const [expandedIssues, setExpandedIssues] = useState<Set<string>>(new Set())

  // -- Detail View State
  const [copiedText, setCopiedText] = useState<string | null>(null)
  const [acceptedRecs, setAcceptedRecs] = useState<Set<string>>(new Set())
  const [rejectedRecs, setRejectedRecs] = useState<Set<string>>(new Set())

  // -- Refiner Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // -- Loading message rotation
  useEffect(() => {
    if (!loading) return
    const interval = setInterval(() => {
      setLoadingMsgIndex(prev => (prev + 1) % LOADING_MESSAGES.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [loading])

  // -- Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // -- Sample data effect
  useEffect(() => {
    if (sampleDataOn) {
      const sampleStoredAudit: StoredAudit = {
        id: 'sample-1',
        url: SAMPLE_AUDIT.page_url,
        date: '2025-02-25T10:30:00Z',
        score: SAMPLE_AUDIT.overall_score,
        grade: SAMPLE_AUDIT.grade,
        status: 'completed',
        data: SAMPLE_AUDIT,
      }
      setAudits([sampleStoredAudit])
      setCurrentAudit(SAMPLE_AUDIT)
    } else {
      setAudits([])
      setCurrentAudit(null)
      setCurrentView('dashboard')
    }
  }, [sampleDataOn])

  // -- URL Validation
  const validateUrl = useCallback((url: string): boolean => {
    if (!url.trim()) { setUrlError('Please enter a URL'); return false }
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`)
      if (!parsed.hostname.includes('.')) { setUrlError('Please enter a valid domain'); return false }
      setUrlError('')
      return true
    } catch {
      setUrlError('Please enter a valid URL (e.g., https://example.com)')
      return false
    }
  }, [])

  // -- Run SEO Audit
  const runAudit = useCallback(async () => {
    const normalizedUrl = urlInput.startsWith('http') ? urlInput : `https://${urlInput}`
    if (!validateUrl(urlInput)) return
    setLoading(true)
    setErrorMsg('')
    setLoadingMsgIndex(0)
    setActiveAgentId(SEO_AUDIT_COORDINATOR_ID)

    try {
      const result = await callAIAgent(
        `Perform a comprehensive SEO audit for: ${normalizedUrl}`,
        SEO_AUDIT_COORDINATOR_ID
      )

      if (result.success) {
        const rawResult = result?.response?.result
        let auditData: SEOAuditReport | null = null

        if (rawResult) {
          if (typeof rawResult === 'object' && rawResult.overall_score !== undefined) {
            auditData = rawResult as SEOAuditReport
          } else {
            const parsed = parseLLMJson(rawResult)
            if (parsed && typeof parsed === 'object' && !parsed.error) {
              auditData = parsed as SEOAuditReport
            }
          }
        }

        if (!auditData) {
          const fullParsed = parseLLMJson(result?.response)
          if (fullParsed?.result && typeof fullParsed.result === 'object') {
            auditData = fullParsed.result as SEOAuditReport
          }
        }

        if (auditData) {
          if (!auditData.page_url) auditData.page_url = normalizedUrl
          setCurrentAudit(auditData)

          const newAudit: StoredAudit = {
            id: `audit-${Date.now()}`,
            url: auditData.page_url || normalizedUrl,
            date: new Date().toISOString(),
            score: auditData.overall_score ?? 0,
            grade: auditData.grade ?? '--',
            status: 'completed',
            data: auditData,
          }
          setAudits(prev => [newAudit, ...prev])
          setCurrentView('results')
        } else {
          setErrorMsg('Could not parse the audit response. Please try again.')
        }
      } else {
        setErrorMsg(result.error || 'Audit failed. Please try again.')
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [urlInput, validateUrl])

  // -- Copy to clipboard
  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedText(text)
    setTimeout(() => setCopiedText(null), 2000)
  }, [])

  // -- Export report
  const exportReport = useCallback(() => {
    if (!currentAudit) return
    const dataStr = JSON.stringify(currentAudit, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `seo-audit-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [currentAudit])

  // -- Toggle accordion
  const toggleExpanded = useCallback((key: string) => {
    setExpandedIssues(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  // -- Toggle accept/reject recommendation
  const toggleAccept = useCallback((key: string) => {
    setAcceptedRecs(prev => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
        setRejectedRecs(p => { const n = new Set(p); n.delete(key); return n })
      }
      return next
    })
  }, [])

  const toggleReject = useCallback((key: string) => {
    setRejectedRecs(prev => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
        setAcceptedRecs(p => { const n = new Set(p); n.delete(key); return n })
      }
      return next
    })
  }, [])

  // -- Refiner chat
  const sendRefinerMessage = useCallback(async () => {
    if (!chatInput.trim() || !currentAudit) return
    const userMessage = chatInput.trim()
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setChatLoading(true)
    setActiveAgentId(RECOMMENDATION_REFINER_ID)

    const safeTitles = Array.isArray(currentAudit?.meta_tags?.meta_titles) ? currentAudit.meta_tags.meta_titles : []
    const safeDescs = Array.isArray(currentAudit?.meta_tags?.meta_descriptions) ? currentAudit.meta_tags.meta_descriptions : []
    const safeKws = Array.isArray(currentAudit?.keyword_research?.keyword_opportunities) ? currentAudit.keyword_research.keyword_opportunities.slice(0, 5) : []

    const contextMessage = `I'm looking at an SEO audit for ${currentAudit?.page_url ?? 'a website'}. Here are the current recommendations:
Meta Titles: ${JSON.stringify(safeTitles)}
Meta Descriptions: ${JSON.stringify(safeDescs)}
Keywords: ${JSON.stringify(safeKws)}

User request: ${userMessage}`

    try {
      const result = await callAIAgent(contextMessage, RECOMMENDATION_REFINER_ID)
      if (result.success) {
        const rawResult = result?.response?.result
        let refinerData: RefinerResponse | null = null

        if (rawResult) {
          if (typeof rawResult === 'object' && rawResult.refined_recommendations !== undefined) {
            refinerData = rawResult as RefinerResponse
          } else {
            const parsed = parseLLMJson(rawResult)
            if (parsed && typeof parsed === 'object' && !parsed.error) {
              refinerData = parsed as RefinerResponse
            }
          }
        }

        const explanationText = refinerData?.explanation ?? ''
        const additionalText = refinerData?.additional_suggestions ?? ''
        let responseContent = explanationText
        if (additionalText) responseContent += '\n\n' + additionalText

        if (!responseContent && rawResult) {
          if (typeof rawResult === 'string') responseContent = rawResult
          else responseContent = JSON.stringify(rawResult, null, 2)
        }

        setChatMessages(prev => [...prev, { role: 'assistant', content: responseContent || 'Here are the refined recommendations.', refinedData: refinerData }])
      } else {
        setChatMessages(prev => [...prev, { role: 'assistant', content: result.error || 'Failed to get refinement. Please try again.' }])
      }
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred. Please try again.' }])
    } finally {
      setChatLoading(false)
      setActiveAgentId(null)
    }
  }, [chatInput, currentAudit])

  // -- View audit from history
  const viewAudit = useCallback((audit: StoredAudit) => {
    setCurrentAudit(audit.data)
    setCurrentView('results')
    setFilterTab('all')
    setExpandedIssues(new Set())
  }, [])

  // -- Navigate to detail
  const goToDetail = useCallback(() => {
    setCurrentView('detail')
    setChatMessages([])
    setChatInput('')
    setAcceptedRecs(new Set())
    setRejectedRecs(new Set())
  }, [])

  // -- Quick stats
  const totalAudits = audits.length
  const avgScore = totalAudits > 0 ? Math.round(audits.reduce((sum, a) => sum + a.score, 0) / totalAudits) : 0
  const topIssueCategory = currentAudit ? (() => {
    const scores = currentAudit?.category_scores
    if (!scores) return 'N/A'
    const cats = [
      { name: 'Internal Links', score: scores.internal_links ?? 100 },
      { name: 'Keywords', score: scores.keywords ?? 100 },
      { name: 'Content', score: scores.content ?? 100 },
      { name: 'Meta Tags', score: scores.meta_tags ?? 100 },
    ]
    cats.sort((a, b) => a.score - b.score)
    return cats[0]?.name ?? 'N/A'
  })() : 'N/A'

  // -- Filtered data for Results view
  const criticalIssues = Array.isArray(currentAudit?.critical_issues) ? currentAudit!.critical_issues : []
  const quickWins = Array.isArray(currentAudit?.quick_wins) ? currentAudit!.quick_wins : []
  const contentIssues = Array.isArray(currentAudit?.content_audit?.issues) ? currentAudit!.content_audit.issues : []
  const keywordOpps = Array.isArray(currentAudit?.keyword_research?.keyword_opportunities) ? currentAudit!.keyword_research.keyword_opportunities : []
  const competitorKws = Array.isArray(currentAudit?.keyword_research?.competitor_keywords) ? currentAudit!.keyword_research.competitor_keywords : []
  const metaTitles = Array.isArray(currentAudit?.meta_tags?.meta_titles) ? currentAudit!.meta_tags.meta_titles : []
  const metaDescs = Array.isArray(currentAudit?.meta_tags?.meta_descriptions) ? currentAudit!.meta_tags.meta_descriptions : []
  const internalLinks = Array.isArray(currentAudit?.internal_links) ? currentAudit!.internal_links : []

  // ============================================================
  // RENDER: SIDEBAR
  // ============================================================
  function renderSidebar() {
    const navItems: { key: SidebarNav; icon: React.ReactNode; label: string }[] = [
      { key: 'dashboard', icon: <FiHome size={18} />, label: 'Dashboard' },
      { key: 'history', icon: <FiClock size={18} />, label: 'Audit History' },
      { key: 'settings', icon: <FiSettings size={18} />, label: 'Settings' },
    ]

    return (
      <div className={`fixed top-0 left-0 h-full bg-[hsl(20,28%,6%)] border-r border-[hsl(20,18%,12%)] z-40 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-56' : 'w-16'}`}>
        <div className="flex items-center gap-3 px-4 h-16 border-b border-[hsl(20,18%,12%)]">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-[hsl(20,18%,12%)] transition-colors text-[hsl(35,20%,90%)]">
            <FiMenu size={18} />
          </button>
          {sidebarOpen && <span className="font-serif text-lg font-semibold tracking-wide text-[hsl(36,60%,31%)]">SEO Hub</span>}
        </div>
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => { setSidebarNav(item.key); if (item.key === 'dashboard') setCurrentView('dashboard') }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-sans transition-all duration-200 ${sidebarNav === item.key ? 'bg-[hsl(20,18%,12%)] text-[hsl(36,60%,31%)]' : 'text-[hsl(35,15%,55%)] hover:text-[hsl(35,20%,90%)] hover:bg-[hsl(20,18%,15%)]'}`}
            >
              {item.icon}
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-[hsl(20,18%,12%)]">
          {sidebarOpen && (
            <div className="space-y-3">
              <div className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Agents</div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-sans">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === SEO_AUDIT_COORDINATOR_ID ? 'bg-green-500 animate-pulse' : 'bg-[hsl(20,18%,16%)]'}`} />
                  <span className="text-[hsl(35,15%,55%)] truncate">SEO Audit Coordinator</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-sans">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === RECOMMENDATION_REFINER_ID ? 'bg-green-500 animate-pulse' : 'bg-[hsl(20,18%,16%)]'}`} />
                  <span className="text-[hsl(35,15%,55%)] truncate">Recommendation Refiner</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: HEADER
  // ============================================================
  function renderHeader() {
    return (
      <header className="h-16 border-b border-[hsl(20,18%,16%)] bg-[hsl(20,25%,7%)] flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <TbSeo size={24} className="text-[hsl(36,60%,31%)]" />
          <h1 className="text-lg font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">SEO Optimization Hub</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 cursor-pointer font-sans text-sm select-none" onClick={() => setSampleDataOn(!sampleDataOn)}>
            <span className="text-[hsl(35,15%,55%)]">Sample Data</span>
            <div className="relative">
              <div className={`w-10 h-5 rounded-full transition-colors duration-200 ${sampleDataOn ? 'bg-[hsl(36,60%,31%)]' : 'bg-[hsl(20,18%,16%)]'}`} />
              <div className="absolute top-0.5 w-4 h-4 rounded-full bg-[hsl(35,20%,90%)] shadow transition-all duration-200" style={{ left: sampleDataOn ? '22px' : '2px' }} />
            </div>
          </div>
        </div>
      </header>
    )
  }

  // ============================================================
  // RENDER: DASHBOARD VIEW
  // ============================================================
  function renderDashboard() {
    return (
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-5 shadow-sm shadow-black/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-[hsl(20,18%,15%)]"><TbReportSearch size={18} className="text-[hsl(36,60%,31%)]" /></div>
              <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Pages Audited</span>
            </div>
            <div className="text-2xl font-serif font-bold text-[hsl(35,20%,90%)]">{totalAudits}</div>
          </div>
          <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-5 shadow-sm shadow-black/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-[hsl(20,18%,15%)]"><FiTrendingUp size={18} className="text-[hsl(36,60%,31%)]" /></div>
              <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Avg. Score</span>
            </div>
            <div className="text-2xl font-serif font-bold text-[hsl(35,20%,90%)]">{totalAudits > 0 ? avgScore : '--'}</div>
          </div>
          <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-5 shadow-sm shadow-black/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-[hsl(20,18%,15%)]"><FiAlertTriangle size={18} className="text-[hsl(36,60%,31%)]" /></div>
              <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Top Issue Area</span>
            </div>
            <div className="text-2xl font-serif font-bold text-[hsl(35,20%,90%)]">{topIssueCategory}</div>
          </div>
        </div>

        {/* URL Input + Last Audit */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* URL Input Area */}
          <div className="flex-[3] bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
            <div className="flex items-center gap-2 mb-4">
              <HiOutlineGlobeAlt size={20} className="text-[hsl(36,60%,31%)]" />
              <h2 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Run SEO Audit</h2>
            </div>
            <p className="text-sm font-sans text-[hsl(35,15%,55%)] mb-4 leading-relaxed">Enter a page URL to analyze content quality, keywords, meta tags, and internal linking structure.</p>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(35,15%,55%)]" />
                <input
                  type="text"
                  placeholder="Enter page or sitemap URL..."
                  value={urlInput}
                  onChange={(e) => { setUrlInput(e.target.value); if (urlError) setUrlError('') }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !loading) runAudit() }}
                  className="w-full pl-10 pr-4 py-3 bg-[hsl(20,20%,20%)] border border-[hsl(20,18%,16%)] rounded-lg text-sm font-sans text-[hsl(35,20%,90%)] placeholder:text-[hsl(35,15%,40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(36,60%,31%)] focus:border-transparent transition-all"
                  disabled={loading}
                />
              </div>
              <button
                onClick={runAudit}
                disabled={loading || !urlInput.trim()}
                className="px-6 py-3 bg-[hsl(35,20%,90%)] text-[hsl(20,30%,8%)] rounded-lg text-sm font-sans font-semibold hover:bg-[hsl(35,20%,85%)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <FiLoader size={16} className="animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <HiOutlineDocumentMagnifyingGlass size={16} />
                    <span>Run SEO Audit</span>
                  </>
                )}
              </button>
            </div>
            {urlError && <p className="mt-2 text-xs font-sans text-[hsl(0,63%,31%)] flex items-center gap-1"><FiAlertCircle size={12} /> {urlError}</p>}
            {errorMsg && <p className="mt-2 text-xs font-sans text-[hsl(0,63%,31%)] flex items-center gap-1"><FiAlertCircle size={12} /> {errorMsg}</p>}
            {loading && (
              <div className="mt-4 flex items-center gap-3 text-sm font-sans text-[hsl(36,60%,31%)]">
                <FiActivity size={16} className="animate-pulse" />
                <span>{LOADING_MESSAGES[loadingMsgIndex]}</span>
              </div>
            )}
          </div>

          {/* Last Audit Summary */}
          <div className="flex-[2] bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
            <div className="flex items-center gap-2 mb-4">
              <FiActivity size={18} className="text-[hsl(36,60%,31%)]" />
              <h2 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Last Audit</h2>
            </div>
            {currentAudit ? (
              <div className="flex flex-col items-center gap-3">
                <ScoreCircle score={currentAudit.overall_score ?? 0} size={100} />
                <div className="text-center">
                  <span className="text-lg font-serif font-bold text-[hsl(36,60%,31%)]">Grade: {currentAudit.grade ?? '--'}</span>
                  <p className="text-xs font-sans text-[hsl(35,15%,55%)] mt-1 font-mono truncate max-w-full">{currentAudit.page_url ?? ''}</p>
                </div>
                <button onClick={() => { setCurrentView('results'); setSidebarNav('dashboard') }} className="text-xs font-sans text-[hsl(36,60%,31%)] hover:underline flex items-center gap-1 mt-1">
                  View Full Report <FiChevronRight size={12} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-6">
                <HiOutlineSparkles size={32} className="text-[hsl(20,18%,16%)] mb-3" />
                <p className="text-sm font-sans text-[hsl(35,15%,55%)] leading-relaxed">No audit results yet. Enter a URL to run your first SEO audit.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Audits Table */}
        <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] shadow-sm shadow-black/20">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-[hsl(20,18%,16%)]">
            <FiClock size={18} className="text-[hsl(36,60%,31%)]" />
            <h2 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Recent Audits</h2>
          </div>
          {audits.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-[hsl(20,18%,16%)]">
                    <th className="text-left px-6 py-3 text-xs font-medium text-[hsl(35,15%,55%)] uppercase tracking-wider">URL</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-[hsl(35,15%,55%)] uppercase tracking-wider">Date</th>
                    <th className="text-center px-6 py-3 text-xs font-medium text-[hsl(35,15%,55%)] uppercase tracking-wider">Score</th>
                    <th className="text-center px-6 py-3 text-xs font-medium text-[hsl(35,15%,55%)] uppercase tracking-wider">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-medium text-[hsl(35,15%,55%)] uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.map(audit => (
                    <tr key={audit.id} className="border-b border-[hsl(20,18%,16%)] hover:bg-[hsl(20,18%,15%)] transition-colors cursor-pointer" onClick={() => viewAudit(audit)}>
                      <td className="px-6 py-4 font-mono text-[hsl(35,20%,90%)] text-xs truncate max-w-[280px]">{audit.url}</td>
                      <td className="px-6 py-4 text-[hsl(35,15%,55%)] text-xs">{new Date(audit.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-xs font-bold ${audit.score >= 80 ? 'bg-green-900/30 text-green-400' : audit.score >= 60 ? 'bg-amber-900/30 text-[hsl(36,60%,45%)]' : 'bg-red-900/30 text-red-400'}`}>{audit.score}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-green-900/20 text-green-400">
                          <FiCheckCircle size={10} /> {audit.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-[hsl(36,60%,31%)] hover:text-[hsl(36,60%,45%)] transition-colors text-xs flex items-center gap-1 ml-auto">
                          View <FiChevronRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <FiSearch size={32} className="mx-auto text-[hsl(20,18%,16%)] mb-3" />
              <p className="text-sm font-sans text-[hsl(35,15%,55%)]">No audits yet. Enter a URL above to get started.</p>
            </div>
          )}
        </div>

        {/* Settings Panel */}
        {sidebarNav === 'settings' && (
          <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
            <h2 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)] mb-4">Settings</h2>
            <div className="space-y-4 text-sm font-sans text-[hsl(35,15%,55%)]">
              <div className="flex items-center justify-between py-3 border-b border-[hsl(20,18%,16%)]">
                <span>Auto-expand critical issues in reports</span>
                <span className="text-[hsl(36,60%,31%)]">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-[hsl(20,18%,16%)]">
                <span>Export format</span>
                <span className="text-[hsl(36,60%,31%)]">JSON</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span>Agent timeout</span>
                <span className="text-[hsl(36,60%,31%)]">5 minutes</span>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ============================================================
  // RENDER: RESULTS VIEW
  // ============================================================
  function renderResults() {
    if (!currentAudit) return null
    const scores = currentAudit.category_scores

    return (
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        {/* Back + Export Bar */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button onClick={() => { setCurrentView('dashboard'); setSidebarNav('dashboard') }} className="flex items-center gap-2 text-sm font-sans text-[hsl(35,15%,55%)] hover:text-[hsl(35,20%,90%)] transition-colors">
            <FiArrowLeft size={16} /> Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <button onClick={goToDetail} className="px-4 py-2 text-sm font-sans bg-[hsl(20,18%,15%)] text-[hsl(35,20%,90%)] rounded-lg border border-[hsl(20,18%,16%)] hover:bg-[hsl(20,20%,20%)] transition-colors flex items-center gap-2">
              <HiOutlineChatBubbleLeftRight size={16} /> Refine Recommendations
            </button>
            <button onClick={exportReport} className="px-4 py-2 text-sm font-sans bg-[hsl(36,60%,31%)] text-[hsl(35,20%,95%)] rounded-lg hover:bg-[hsl(36,60%,36%)] transition-colors flex items-center gap-2">
              <FiDownload size={16} /> Export Report
            </button>
          </div>
        </div>

        {/* Overall Score Card */}
        <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <ScoreCircle score={currentAudit.overall_score ?? 0} size={140} />
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
                <h2 className="text-2xl font-serif font-bold text-[hsl(35,20%,90%)]">Overall SEO Score</h2>
                <span className={`px-3 py-1 text-sm font-sans font-bold rounded-lg ${(currentAudit.overall_score ?? 0) >= 80 ? 'bg-green-900/30 text-green-400' : (currentAudit.overall_score ?? 0) >= 60 ? 'bg-amber-900/30 text-[hsl(36,60%,45%)]' : 'bg-red-900/30 text-red-400'}`}>Grade: {currentAudit.grade ?? '--'}</span>
              </div>
              <p className="text-xs font-mono text-[hsl(35,15%,55%)] mb-3">{currentAudit.page_url ?? ''}</p>
              {currentAudit.summary && (
                <div className="text-sm font-sans text-[hsl(35,15%,55%)] leading-relaxed">
                  {renderMarkdown(currentAudit.summary)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
          <h3 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)] mb-5">Category Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
            <CategoryBar label="Content Quality" score={scores?.content ?? 0} icon={<FiFileText size={14} className="text-[hsl(27,61%,35%)]" />} />
            <CategoryBar label="Keywords" score={scores?.keywords ?? 0} icon={<FiTarget size={14} className="text-[hsl(36,60%,31%)]" />} />
            <CategoryBar label="Meta Tags" score={scores?.meta_tags ?? 0} icon={<FiTag size={14} className="text-[hsl(30,50%,40%)]" />} />
            <CategoryBar label="Internal Links" score={scores?.internal_links ?? 0} icon={<FiLink size={14} className="text-[hsl(20,45%,45%)]" />} />
          </div>
        </div>

        {/* Critical Issues */}
        {criticalIssues.length > 0 && (
          <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
            <div className="flex items-center gap-2 mb-4">
              <FiAlertTriangle size={18} className="text-[hsl(0,63%,31%)]" />
              <h3 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Critical Issues ({criticalIssues.length})</h3>
            </div>
            <div className="space-y-3">
              {criticalIssues.map((issue, idx) => {
                const key = `critical-${idx}`
                const isExpanded = expandedIssues.has(key)
                return (
                  <div key={key} className="border border-[hsl(20,18%,16%)] rounded-lg overflow-hidden">
                    <button onClick={() => toggleExpanded(key)} className="w-full flex items-center justify-between p-4 text-left hover:bg-[hsl(20,18%,15%)] transition-colors">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <SeverityBadge severity={issue.category ?? 'Info'} />
                        <span className="text-sm font-sans text-[hsl(35,20%,90%)] truncate">{issue.issue ?? ''}</span>
                      </div>
                      {isExpanded ? <FiChevronUp size={16} className="text-[hsl(35,15%,55%)] flex-shrink-0" /> : <FiChevronDown size={16} className="text-[hsl(35,15%,55%)] flex-shrink-0" />}
                    </button>
                    {isExpanded && (
                      <div className="px-4 pb-4 space-y-2 border-t border-[hsl(20,18%,16%)]">
                        <div className="pt-3">
                          <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Impact</span>
                          <p className="text-sm font-sans text-[hsl(35,20%,90%)] mt-1">{issue.impact ?? ''}</p>
                        </div>
                        <div>
                          <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Fix</span>
                          <p className="text-sm font-sans text-[hsl(36,60%,31%)] mt-1">{issue.fix ?? ''}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Quick Wins */}
        {quickWins.length > 0 && (
          <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
            <div className="flex items-center gap-2 mb-4">
              <FiZap size={18} className="text-[hsl(36,60%,31%)]" />
              <h3 className="text-base font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Quick Wins ({quickWins.length})</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickWins.map((win, idx) => (
                <div key={idx} className="bg-[hsl(20,18%,15%)] rounded-lg p-4 border border-[hsl(20,18%,16%)]">
                  <p className="text-sm font-sans text-[hsl(35,20%,90%)] font-medium mb-2">{win.action ?? ''}</p>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-sans">
                      <FiTrendingUp size={12} className="text-green-500 flex-shrink-0" />
                      <span className="text-[hsl(35,15%,55%)]">{win.expected_impact ?? ''}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-sans">
                      <FiActivity size={12} className="text-[hsl(36,60%,31%)] flex-shrink-0" />
                      <span className="text-[hsl(35,15%,55%)]">Effort: {win.effort ?? ''}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] shadow-sm shadow-black/20 overflow-hidden">
          <div className="flex border-b border-[hsl(20,18%,16%)] overflow-x-auto">
            {([
              { key: 'all' as FilterTab, label: 'All', icon: <FiSearch size={14} /> },
              { key: 'content' as FilterTab, label: 'Content Issues', icon: <FiFileText size={14} /> },
              { key: 'keywords' as FilterTab, label: 'Keywords', icon: <FiTarget size={14} /> },
              { key: 'meta' as FilterTab, label: 'Meta Tags', icon: <FiTag size={14} /> },
              { key: 'links' as FilterTab, label: 'Internal Links', icon: <FiLink size={14} /> },
            ]).map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilterTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-sans whitespace-nowrap border-b-2 transition-colors ${filterTab === tab.key ? 'border-[hsl(36,60%,31%)] text-[hsl(36,60%,31%)]' : 'border-transparent text-[hsl(35,15%,55%)] hover:text-[hsl(35,20%,90%)]'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
          <div className="p-6">
            {/* Content Issues Tab */}
            {(filterTab === 'all' || filterTab === 'content') && contentIssues.length > 0 && (
              <div className="mb-6">
                {filterTab === 'all' && <h4 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiFileText size={14} className="text-[hsl(27,61%,35%)]" /> Content Issues</h4>}
                <div className="space-y-3">
                  {contentIssues.map((issue, idx) => {
                    const key = `content-${idx}`
                    const isExpanded = expandedIssues.has(key)
                    return (
                      <div key={key} className="border border-[hsl(20,18%,16%)] rounded-lg overflow-hidden">
                        <button onClick={() => toggleExpanded(key)} className="w-full flex items-center justify-between p-4 text-left hover:bg-[hsl(20,18%,15%)] transition-colors">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <SeverityBadge severity={issue.severity ?? 'Info'} />
                            <span className="text-sm font-sans text-[hsl(35,20%,90%)] truncate">{issue.issue ?? ''}</span>
                          </div>
                          {isExpanded ? <FiChevronUp size={16} className="text-[hsl(35,15%,55%)]" /> : <FiChevronDown size={16} className="text-[hsl(35,15%,55%)]" />}
                        </button>
                        {isExpanded && (
                          <div className="px-4 pb-4 space-y-2 border-t border-[hsl(20,18%,16%)]">
                            <div className="pt-3">
                              <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Current State</span>
                              <p className="text-sm font-sans text-[hsl(35,20%,90%)] mt-1">{issue.current_state ?? ''}</p>
                            </div>
                            <div>
                              <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Recommendation</span>
                              <p className="text-sm font-sans text-[hsl(36,60%,31%)] mt-1">{issue.recommendation ?? ''}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Heading Structure & Content Quality */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentAudit?.content_audit?.heading_structure && (
                    <div className="bg-[hsl(20,18%,15%)] rounded-lg p-4 border border-[hsl(20,18%,16%)]">
                      <h5 className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider mb-2">Heading Structure</h5>
                      <div className="space-y-1.5 text-sm font-sans">
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Has H1</span>
                          <span className={currentAudit.content_audit.heading_structure.has_h1 ? 'text-green-400' : 'text-red-400'}>{currentAudit.content_audit.heading_structure.has_h1 ? 'Yes' : 'No'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">H1 Count</span>
                          <span className="text-[hsl(35,20%,90%)]">{currentAudit.content_audit.heading_structure.h1_count ?? 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Hierarchy Valid</span>
                          <span className={currentAudit.content_audit.heading_structure.hierarchy_valid ? 'text-green-400' : 'text-red-400'}>{currentAudit.content_audit.heading_structure.hierarchy_valid ? 'Yes' : 'No'}</span>
                        </div>
                        {currentAudit.content_audit.heading_structure.details && <p className="text-xs text-[hsl(35,15%,55%)] mt-2 leading-relaxed">{currentAudit.content_audit.heading_structure.details}</p>}
                      </div>
                    </div>
                  )}
                  {currentAudit?.content_audit?.content_quality && (
                    <div className="bg-[hsl(20,18%,15%)] rounded-lg p-4 border border-[hsl(20,18%,16%)]">
                      <h5 className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider mb-2">Content Quality</h5>
                      <div className="space-y-1.5 text-sm font-sans">
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Word Count</span>
                          <span className="text-[hsl(35,20%,90%)] font-mono">{currentAudit.content_audit.content_quality.word_count ?? 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Readability</span>
                          <span className="text-[hsl(36,60%,31%)]">{currentAudit.content_audit.content_quality.readability_score ?? '--'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Thin Content</span>
                          <span className={currentAudit.content_audit.content_quality.thin_content ? 'text-red-400' : 'text-green-400'}>{currentAudit.content_audit.content_quality.thin_content ? 'Yes' : 'No'}</span>
                        </div>
                        {currentAudit.content_audit.content_quality.details && <p className="text-xs text-[hsl(35,15%,55%)] mt-2 leading-relaxed">{currentAudit.content_audit.content_quality.details}</p>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Keywords Tab */}
            {(filterTab === 'all' || filterTab === 'keywords') && keywordOpps.length > 0 && (
              <div className="mb-6">
                {filterTab === 'all' && <h4 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiTarget size={14} className="text-[hsl(36,60%,31%)]" /> Keyword Opportunities</h4>}
                {currentAudit?.keyword_research?.primary_topic && <p className="text-xs font-sans text-[hsl(35,15%,55%)] mb-3">Primary Topic: <span className="text-[hsl(36,60%,31%)] font-medium">{currentAudit.keyword_research.primary_topic}</span></p>}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-sans">
                    <thead>
                      <tr className="border-b border-[hsl(20,18%,16%)]">
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Keyword</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Volume</th>
                        <th className="text-center px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Difficulty</th>
                        <th className="text-center px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Opportunity</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Intent</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Usage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keywordOpps.map((kw, idx) => {
                        const key = `kw-${idx}`
                        const isExpanded = expandedIssues.has(key)
                        return (
                          <React.Fragment key={idx}>
                            <tr className="border-b border-[hsl(20,18%,16%)] hover:bg-[hsl(20,18%,15%)] cursor-pointer transition-colors" onClick={() => toggleExpanded(key)}>
                              <td className="px-4 py-3 text-[hsl(35,20%,90%)] font-medium">{kw.keyword ?? ''}</td>
                              <td className="px-4 py-3 text-[hsl(35,15%,55%)] font-mono text-xs">{kw.search_volume ?? ''}</td>
                              <td className="px-4 py-3 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <div className="w-12 h-1.5 bg-[hsl(20,18%,16%)] rounded-full overflow-hidden"><div className={`h-full rounded-full ${(kw.difficulty ?? 0) > 60 ? 'bg-red-500' : (kw.difficulty ?? 0) > 40 ? 'bg-[hsl(36,60%,31%)]' : 'bg-green-500'}`} style={{ width: `${kw.difficulty ?? 0}%` }} /></div>
                                  <span className="text-xs text-[hsl(35,15%,55%)] font-mono">{kw.difficulty ?? 0}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`px-2 py-0.5 text-xs rounded ${kw.opportunity_score === 'High' ? 'bg-green-900/30 text-green-400' : kw.opportunity_score === 'Medium' ? 'bg-amber-900/30 text-[hsl(36,60%,45%)]' : 'bg-[hsl(20,18%,15%)] text-[hsl(35,15%,55%)]'}`}>{kw.opportunity_score ?? ''}</span>
                              </td>
                              <td className="px-4 py-3 text-[hsl(35,15%,55%)] text-xs">{kw.search_intent ?? ''}</td>
                              <td className="px-4 py-3 text-[hsl(35,15%,55%)] text-xs">{kw.current_usage ?? ''}</td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-[hsl(20,18%,15%)]">
                                <td colSpan={6} className="px-4 py-3">
                                  <span className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider">Recommendation</span>
                                  <p className="text-sm font-sans text-[hsl(36,60%,31%)] mt-1">{kw.recommendation ?? ''}</p>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Competitor Keywords */}
                {competitorKws.length > 0 && (
                  <div className="mt-4">
                    <h5 className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider mb-2">Competitor Keyword Gaps</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {competitorKws.map((ck, idx) => (
                        <div key={idx} className="bg-[hsl(20,18%,15%)] rounded-lg p-3 border border-[hsl(20,18%,16%)] flex items-center justify-between">
                          <div className="min-w-0">
                            <span className="text-sm font-sans text-[hsl(35,20%,90%)] font-medium">{ck.keyword ?? ''}</span>
                            <p className="text-xs font-mono text-[hsl(35,15%,55%)] mt-0.5 truncate">{ck.competitor_url ?? ''}</p>
                          </div>
                          <span className={`px-2 py-0.5 text-xs font-sans rounded flex-shrink-0 ml-2 ${ck.gap_type === 'Missing' ? 'bg-red-900/30 text-red-400' : 'bg-amber-900/30 text-[hsl(36,60%,45%)]'}`}>{ck.gap_type ?? ''}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Meta Tags Tab */}
            {(filterTab === 'all' || filterTab === 'meta') && (metaTitles.length > 0 || metaDescs.length > 0) && (
              <div className="mb-6">
                {filterTab === 'all' && <h4 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiTag size={14} className="text-[hsl(30,50%,40%)]" /> Meta Tags</h4>}

                {/* Current Meta Analysis */}
                {currentAudit?.meta_tags?.current_meta_analysis && (
                  <div className="bg-[hsl(20,18%,15%)] rounded-lg p-4 border border-[hsl(20,18%,16%)] mb-4">
                    <h5 className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider mb-3">Current Meta Analysis</h5>
                    <div className="space-y-2 text-sm font-sans">
                      <div>
                        <span className="text-[hsl(35,15%,55%)]">Current Title:</span>
                        <p className="text-[hsl(35,20%,90%)] font-mono text-xs mt-0.5">{currentAudit.meta_tags.current_meta_analysis.current_title ?? ''}</p>
                        {currentAudit.meta_tags.current_meta_analysis.title_issues && <p className="text-xs text-[hsl(0,63%,31%)] mt-1">{currentAudit.meta_tags.current_meta_analysis.title_issues}</p>}
                      </div>
                      <div>
                        <span className="text-[hsl(35,15%,55%)]">Current Description:</span>
                        <p className="text-[hsl(35,20%,90%)] font-mono text-xs mt-0.5">{currentAudit.meta_tags.current_meta_analysis.current_description ?? ''}</p>
                        {currentAudit.meta_tags.current_meta_analysis.description_issues && <p className="text-xs text-[hsl(0,63%,31%)] mt-1">{currentAudit.meta_tags.current_meta_analysis.description_issues}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Suggested Titles */}
                {metaTitles.length > 0 && (
                  <div className="mb-4">
                    <h5 className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider mb-2">Suggested Meta Titles</h5>
                    <div className="space-y-3">
                      {metaTitles.map((mt, idx) => (
                        <div key={idx} className="bg-[hsl(20,18%,15%)] rounded-lg p-4 border border-[hsl(20,18%,16%)]">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-sans text-[hsl(35,20%,90%)] font-medium">{mt.title ?? ''}</p>
                              <div className="flex items-center gap-3 mt-2">
                                <span className={`text-xs font-mono ${(mt.character_count ?? 0) <= 60 ? 'text-green-400' : 'text-red-400'}`}>{mt.character_count ?? 0} chars</span>
                                <span className="text-xs font-sans text-[hsl(35,15%,55%)]">Keyword: {mt.primary_keyword ?? ''}</span>
                              </div>
                              {mt.notes && <p className="text-xs font-sans text-[hsl(35,15%,55%)] mt-1">{mt.notes}</p>}
                            </div>
                            <button onClick={() => copyToClipboard(mt.title ?? '')} className="p-1.5 rounded-lg hover:bg-[hsl(20,20%,20%)] transition-colors text-[hsl(35,15%,55%)] flex-shrink-0">
                              {copiedText === mt.title ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Descriptions */}
                {metaDescs.length > 0 && (
                  <div>
                    <h5 className="text-xs font-sans text-[hsl(35,15%,55%)] uppercase tracking-wider mb-2">Suggested Meta Descriptions</h5>
                    <div className="space-y-3">
                      {metaDescs.map((md, idx) => (
                        <div key={idx} className="bg-[hsl(20,18%,15%)] rounded-lg p-4 border border-[hsl(20,18%,16%)]">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-sans text-[hsl(35,20%,90%)]">{md.description ?? ''}</p>
                              <div className="flex items-center gap-3 mt-2">
                                <span className={`text-xs font-mono ${(md.character_count ?? 0) <= 160 ? 'text-green-400' : 'text-red-400'}`}>{md.character_count ?? 0} chars</span>
                                <span className={`text-xs font-sans ${md.includes_cta ? 'text-green-400' : 'text-[hsl(35,15%,55%)]'}`}>{md.includes_cta ? 'Includes CTA' : 'No CTA'}</span>
                              </div>
                              {md.notes && <p className="text-xs font-sans text-[hsl(35,15%,55%)] mt-1">{md.notes}</p>}
                            </div>
                            <button onClick={() => copyToClipboard(md.description ?? '')} className="p-1.5 rounded-lg hover:bg-[hsl(20,20%,20%)] transition-colors text-[hsl(35,15%,55%)] flex-shrink-0">
                              {copiedText === md.description ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Internal Links Tab */}
            {(filterTab === 'all' || filterTab === 'links') && internalLinks.length > 0 && (
              <div className="mb-6">
                {filterTab === 'all' && <h4 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiLink size={14} className="text-[hsl(20,45%,45%)]" /> Internal Links</h4>}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-sans">
                    <thead>
                      <tr className="border-b border-[hsl(20,18%,16%)]">
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Direction</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Source</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Target</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Anchor Text</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[hsl(35,15%,55%)] uppercase tracking-wider">Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {internalLinks.map((link, idx) => (
                        <tr key={idx} className="border-b border-[hsl(20,18%,16%)] hover:bg-[hsl(20,18%,15%)] transition-colors">
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 text-xs rounded ${link.direction === 'inbound' ? 'bg-green-900/30 text-green-400' : 'bg-blue-900/30 text-blue-400'}`}>{link.direction ?? ''}</span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[hsl(35,15%,55%)] truncate max-w-[160px]">{link.source_page ?? ''}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[hsl(35,15%,55%)] truncate max-w-[160px]">{link.target_page ?? ''}</td>
                          <td className="px-4 py-3 text-[hsl(36,60%,31%)] text-xs">{link.suggested_anchor_text ?? ''}</td>
                          <td className="px-4 py-3 text-[hsl(35,15%,55%)] text-xs max-w-[200px]">{link.reason ?? ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Empty state for filtered tabs */}
            {filterTab === 'content' && contentIssues.length === 0 && (
              <div className="py-8 text-center text-sm font-sans text-[hsl(35,15%,55%)]">No content issues found.</div>
            )}
            {filterTab === 'keywords' && keywordOpps.length === 0 && (
              <div className="py-8 text-center text-sm font-sans text-[hsl(35,15%,55%)]">No keyword opportunities found.</div>
            )}
            {filterTab === 'meta' && metaTitles.length === 0 && metaDescs.length === 0 && (
              <div className="py-8 text-center text-sm font-sans text-[hsl(35,15%,55%)]">No meta tag suggestions found.</div>
            )}
            {filterTab === 'links' && internalLinks.length === 0 && (
              <div className="py-8 text-center text-sm font-sans text-[hsl(35,15%,55%)]">No internal link suggestions found.</div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: DETAIL VIEW (Recommendations + Refiner Chat)
  // ============================================================
  function renderDetail() {
    if (!currentAudit) return null

    return (
      <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
        {/* Left Panel - Recommendation Details (65%) */}
        <div className="flex-[65] overflow-y-auto p-6 space-y-6 border-r border-[hsl(20,18%,16%)]">
          {/* Back nav */}
          <button onClick={() => setCurrentView('results')} className="flex items-center gap-2 text-sm font-sans text-[hsl(35,15%,55%)] hover:text-[hsl(35,20%,90%)] transition-colors">
            <FiArrowLeft size={16} /> Back to Results
          </button>

          <h2 className="text-lg font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Recommendation Details</h2>

          {/* Meta Title Cards */}
          {metaTitles.length > 0 && (
            <div>
              <h3 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiTag size={14} className="text-[hsl(36,60%,31%)]" /> Meta Title Suggestions</h3>
              <div className="space-y-3">
                {metaTitles.map((mt, idx) => {
                  const recKey = `title-${idx}`
                  const isAccepted = acceptedRecs.has(recKey)
                  const isRejected = rejectedRecs.has(recKey)
                  return (
                    <div key={idx} className={`rounded-lg p-4 border transition-colors ${isAccepted ? 'bg-green-950/20 border-green-800/40' : isRejected ? 'bg-red-950/20 border-red-800/40' : 'bg-[hsl(20,18%,15%)] border-[hsl(20,18%,16%)]'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-sans text-[hsl(35,20%,90%)] font-medium">{mt.title ?? ''}</p>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full ${(mt.character_count ?? 0) <= 60 ? 'bg-green-500' : 'bg-red-500'}`} />
                              <span className={`text-xs font-mono ${(mt.character_count ?? 0) <= 60 ? 'text-green-400' : 'text-red-400'}`}>{mt.character_count ?? 0}/60 chars</span>
                            </div>
                            <span className="text-xs font-sans text-[hsl(35,15%,55%)]">Keyword: <span className="text-[hsl(36,60%,31%)]">{mt.primary_keyword ?? ''}</span></span>
                          </div>
                          {mt.notes && <p className="text-xs font-sans text-[hsl(35,15%,55%)] mt-2">{mt.notes}</p>}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button onClick={() => toggleAccept(recKey)} className={`p-1.5 rounded-lg transition-colors ${isAccepted ? 'bg-green-800/40 text-green-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`} title="Accept">
                            <FiCheck size={14} />
                          </button>
                          <button onClick={() => toggleReject(recKey)} className={`p-1.5 rounded-lg transition-colors ${isRejected ? 'bg-red-800/40 text-red-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`} title="Reject">
                            <FiX size={14} />
                          </button>
                          <button onClick={() => copyToClipboard(mt.title ?? '')} className="p-1.5 rounded-lg hover:bg-[hsl(20,20%,20%)] transition-colors text-[hsl(35,15%,55%)]" title="Copy">
                            {copiedText === mt.title ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Meta Description Cards */}
          {metaDescs.length > 0 && (
            <div>
              <h3 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiFileText size={14} className="text-[hsl(30,50%,40%)]" /> Meta Description Suggestions</h3>
              <div className="space-y-3">
                {metaDescs.map((md, idx) => {
                  const recKey = `desc-${idx}`
                  const isAccepted = acceptedRecs.has(recKey)
                  const isRejected = rejectedRecs.has(recKey)
                  return (
                    <div key={idx} className={`rounded-lg p-4 border transition-colors ${isAccepted ? 'bg-green-950/20 border-green-800/40' : isRejected ? 'bg-red-950/20 border-red-800/40' : 'bg-[hsl(20,18%,15%)] border-[hsl(20,18%,16%)]'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-sans text-[hsl(35,20%,90%)]">{md.description ?? ''}</p>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full ${(md.character_count ?? 0) <= 160 ? 'bg-green-500' : 'bg-red-500'}`} />
                              <span className={`text-xs font-mono ${(md.character_count ?? 0) <= 160 ? 'text-green-400' : 'text-red-400'}`}>{md.character_count ?? 0}/160 chars</span>
                            </div>
                            <span className={`text-xs font-sans flex items-center gap-1 ${md.includes_cta ? 'text-green-400' : 'text-[hsl(35,15%,55%)]'}`}>{md.includes_cta ? <><FiCheck size={10} /> CTA included</> : 'No CTA'}</span>
                          </div>
                          {md.notes && <p className="text-xs font-sans text-[hsl(35,15%,55%)] mt-2">{md.notes}</p>}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button onClick={() => toggleAccept(recKey)} className={`p-1.5 rounded-lg transition-colors ${isAccepted ? 'bg-green-800/40 text-green-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`} title="Accept">
                            <FiCheck size={14} />
                          </button>
                          <button onClick={() => toggleReject(recKey)} className={`p-1.5 rounded-lg transition-colors ${isRejected ? 'bg-red-800/40 text-red-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`} title="Reject">
                            <FiX size={14} />
                          </button>
                          <button onClick={() => copyToClipboard(md.description ?? '')} className="p-1.5 rounded-lg hover:bg-[hsl(20,20%,20%)] transition-colors text-[hsl(35,15%,55%)]" title="Copy">
                            {copiedText === md.description ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Keyword Opportunity Cards */}
          {keywordOpps.length > 0 && (
            <div>
              <h3 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiTarget size={14} className="text-[hsl(36,60%,31%)]" /> Keyword Opportunities</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {keywordOpps.map((kw, idx) => {
                  const recKey = `kw-detail-${idx}`
                  const isAccepted = acceptedRecs.has(recKey)
                  const isRejected = rejectedRecs.has(recKey)
                  return (
                    <div key={idx} className={`rounded-lg p-4 border transition-colors ${isAccepted ? 'bg-green-950/20 border-green-800/40' : isRejected ? 'bg-red-950/20 border-red-800/40' : 'bg-[hsl(20,18%,15%)] border-[hsl(20,18%,16%)]'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-sans text-[hsl(35,20%,90%)] font-medium">{kw.keyword ?? ''}</span>
                        <div className="flex items-center gap-1">
                          <button onClick={() => toggleAccept(recKey)} className={`p-1 rounded transition-colors ${isAccepted ? 'bg-green-800/40 text-green-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`}><FiCheck size={12} /></button>
                          <button onClick={() => toggleReject(recKey)} className={`p-1 rounded transition-colors ${isRejected ? 'bg-red-800/40 text-red-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`}><FiX size={12} /></button>
                        </div>
                      </div>
                      <div className="space-y-1 text-xs font-sans">
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Search Volume</span>
                          <span className="text-[hsl(35,20%,90%)] font-mono">{kw.search_volume ?? ''}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Difficulty</span>
                          <span className="text-[hsl(35,20%,90%)] font-mono">{kw.difficulty ?? 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Opportunity</span>
                          <span className={`font-medium ${kw.opportunity_score === 'High' ? 'text-green-400' : 'text-[hsl(36,60%,45%)]'}`}>{kw.opportunity_score ?? ''}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[hsl(35,15%,55%)]">Intent</span>
                          <span className="text-[hsl(35,20%,90%)]">{kw.search_intent ?? ''}</span>
                        </div>
                      </div>
                      {kw.recommendation && <p className="text-xs font-sans text-[hsl(36,60%,31%)] mt-2 leading-relaxed">{kw.recommendation}</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Internal Link Suggestions */}
          {internalLinks.length > 0 && (
            <div>
              <h3 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiLink size={14} className="text-[hsl(20,45%,45%)]" /> Internal Link Suggestions</h3>
              <div className="space-y-3">
                {internalLinks.map((link, idx) => {
                  const recKey = `link-${idx}`
                  const isAccepted = acceptedRecs.has(recKey)
                  const isRejected = rejectedRecs.has(recKey)
                  return (
                    <div key={idx} className={`rounded-lg p-4 border transition-colors ${isAccepted ? 'bg-green-950/20 border-green-800/40' : isRejected ? 'bg-red-950/20 border-red-800/40' : 'bg-[hsl(20,18%,15%)] border-[hsl(20,18%,16%)]'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 text-xs rounded font-sans ${link.direction === 'inbound' ? 'bg-green-900/30 text-green-400' : 'bg-blue-900/30 text-blue-400'}`}>{link.direction ?? ''}</span>
                            <span className="text-xs font-sans text-[hsl(35,15%,55%)]">Anchor: <span className="text-[hsl(36,60%,31%)]">{link.suggested_anchor_text ?? ''}</span></span>
                          </div>
                          <div className="text-xs font-mono text-[hsl(35,15%,55%)] flex items-center gap-1">
                            <span className="truncate">{link.source_page ?? ''}</span>
                            <FiChevronRight size={10} className="flex-shrink-0" />
                            <span className="truncate">{link.target_page ?? ''}</span>
                          </div>
                          <p className="text-xs font-sans text-[hsl(35,15%,55%)]">{link.reason ?? ''}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button onClick={() => toggleAccept(recKey)} className={`p-1.5 rounded-lg transition-colors ${isAccepted ? 'bg-green-800/40 text-green-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`}><FiCheck size={14} /></button>
                          <button onClick={() => toggleReject(recKey)} className={`p-1.5 rounded-lg transition-colors ${isRejected ? 'bg-red-800/40 text-red-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`}><FiX size={14} /></button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Content Issues */}
          {contentIssues.length > 0 && (
            <div>
              <h3 className="text-sm font-serif font-semibold text-[hsl(35,20%,90%)] mb-3 flex items-center gap-2"><FiFileText size={14} className="text-[hsl(27,61%,35%)]" /> Content Issues</h3>
              <div className="space-y-3">
                {contentIssues.map((issue, idx) => {
                  const recKey = `issue-${idx}`
                  const isAccepted = acceptedRecs.has(recKey)
                  const isRejected = rejectedRecs.has(recKey)
                  return (
                    <div key={idx} className={`rounded-lg p-4 border transition-colors ${isAccepted ? 'bg-green-950/20 border-green-800/40' : isRejected ? 'bg-red-950/20 border-red-800/40' : 'bg-[hsl(20,18%,15%)] border-[hsl(20,18%,16%)]'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <SeverityBadge severity={issue.severity ?? 'Info'} />
                            <span className="text-sm font-sans text-[hsl(35,20%,90%)] font-medium">{issue.issue ?? ''}</span>
                          </div>
                          <p className="text-xs font-sans text-[hsl(35,15%,55%)] mb-1">Current: {issue.current_state ?? ''}</p>
                          <p className="text-xs font-sans text-[hsl(36,60%,31%)]">Fix: {issue.recommendation ?? ''}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button onClick={() => toggleAccept(recKey)} className={`p-1.5 rounded-lg transition-colors ${isAccepted ? 'bg-green-800/40 text-green-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`}><FiCheck size={14} /></button>
                          <button onClick={() => toggleReject(recKey)} className={`p-1.5 rounded-lg transition-colors ${isRejected ? 'bg-red-800/40 text-red-400' : 'hover:bg-[hsl(20,20%,20%)] text-[hsl(35,15%,55%)]'}`}><FiX size={14} /></button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Refiner Chat (35%) */}
        <div className="flex-[35] flex flex-col bg-[hsl(20,25%,7%)] h-full min-h-0">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-[hsl(20,18%,16%)]">
            <HiOutlineChatBubbleLeftRight size={18} className="text-[hsl(36,60%,31%)]" />
            <h3 className="text-sm font-serif font-semibold tracking-wide text-[hsl(35,20%,90%)]">Recommendation Refiner</h3>
            {activeAgentId === RECOMMENDATION_REFINER_ID && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse ml-auto" />}
          </div>

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
            {chatMessages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <HiOutlineSparkles size={28} className="text-[hsl(20,18%,16%)] mb-3" />
                <p className="text-sm font-sans text-[hsl(35,15%,55%)] leading-relaxed max-w-xs">Ask the refiner to adjust meta titles, descriptions, or generate alternative keyword suggestions.</p>
                <div className="mt-4 space-y-2 w-full max-w-xs">
                  {['Make the meta title more compelling', 'Suggest shorter meta descriptions', 'Give me more keyword alternatives'].map((hint, i) => (
                    <button key={i} onClick={() => { setChatInput(hint) }} className="block w-full text-left px-3 py-2 text-xs font-sans text-[hsl(35,15%,55%)] bg-[hsl(20,18%,15%)] rounded-lg border border-[hsl(20,18%,16%)] hover:bg-[hsl(20,20%,20%)] hover:text-[hsl(35,20%,90%)] transition-colors">
                      {hint}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-[hsl(36,60%,31%)] text-[hsl(35,20%,95%)]' : 'bg-[hsl(20,18%,15%)] border border-[hsl(20,18%,16%)] text-[hsl(35,20%,90%)]'}`}>
                  <div className="text-sm font-sans leading-relaxed">
                    {renderMarkdown(msg.content)}
                  </div>
                  {/* Refined recommendations */}
                  {msg.refinedData && Array.isArray(msg.refinedData.refined_recommendations) && msg.refinedData.refined_recommendations.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-[hsl(20,18%,16%)] pt-3">
                      {msg.refinedData.refined_recommendations.map((rec, rIdx) => (
                        <div key={rIdx} className="bg-[hsl(20,20%,20%)] rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-sans text-[hsl(36,60%,31%)] uppercase tracking-wider">{rec.type ?? 'Suggestion'}</span>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-mono ${(rec.character_count ?? 0) <= 160 ? 'text-green-400' : 'text-red-400'}`}>{rec.character_count ?? 0} chars</span>
                              <button onClick={() => copyToClipboard(rec.content ?? '')} className="p-1 rounded hover:bg-[hsl(20,18%,15%)] transition-colors text-[hsl(35,15%,55%)]">
                                {copiedText === rec.content ? <FiCheck size={12} className="text-green-400" /> : <FiCopy size={12} />}
                              </button>
                            </div>
                          </div>
                          <p className="text-sm font-sans text-[hsl(35,20%,90%)]">{rec.content ?? ''}</p>
                          {rec.rationale && <p className="text-xs font-sans text-[hsl(35,15%,55%)] mt-1">{rec.rationale}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-[hsl(20,18%,15%)] border border-[hsl(20,18%,16%)] rounded-lg p-3 flex items-center gap-2">
                  <FiLoader size={14} className="animate-spin text-[hsl(36,60%,31%)]" />
                  <span className="text-sm font-sans text-[hsl(35,15%,55%)]">Refining recommendations...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat input */}
          <div className="p-4 border-t border-[hsl(20,18%,16%)]">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask to refine recommendations..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !chatLoading) sendRefinerMessage() }}
                className="flex-1 px-3 py-2.5 bg-[hsl(20,20%,20%)] border border-[hsl(20,18%,16%)] rounded-lg text-sm font-sans text-[hsl(35,20%,90%)] placeholder:text-[hsl(35,15%,40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(36,60%,31%)] focus:border-transparent"
                disabled={chatLoading}
              />
              <button
                onClick={sendRefinerMessage}
                disabled={chatLoading || !chatInput.trim()}
                className="px-3 py-2.5 bg-[hsl(35,20%,90%)] text-[hsl(20,30%,8%)] rounded-lg hover:bg-[hsl(35,20%,85%)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiSend size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================
  return (
    <InlineErrorBoundary>
      <div className="min-h-screen bg-[hsl(20,30%,4%)] text-[hsl(35,20%,90%)]">
        {renderSidebar()}
        <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-56' : 'ml-16'}`}>
          {renderHeader()}
          <main className="min-h-[calc(100vh-4rem)]">
            {loading && currentView === 'dashboard' && (
              <div className="p-6 max-w-6xl mx-auto">
                <div className="bg-[hsl(20,25%,7%)] rounded-lg border border-[hsl(20,18%,16%)] p-6 shadow-sm shadow-black/20">
                  <div className="flex items-center gap-3 mb-6">
                    <FiLoader size={20} className="animate-spin text-[hsl(36,60%,31%)]" />
                    <span className="text-sm font-sans text-[hsl(36,60%,31%)]">{LOADING_MESSAGES[loadingMsgIndex]}</span>
                  </div>
                  <SkeletonLoader />
                </div>
              </div>
            )}
            {!loading && currentView === 'dashboard' && renderDashboard()}
            {currentView === 'results' && renderResults()}
            {currentView === 'detail' && renderDetail()}
          </main>
        </div>
      </div>
    </InlineErrorBoundary>
  )
}
