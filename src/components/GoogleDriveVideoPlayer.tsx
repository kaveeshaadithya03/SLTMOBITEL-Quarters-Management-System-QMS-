import React, { useState } from 'react'
import { Play, Pause, Video, ExternalLink, RefreshCw, Volume2, Maximize2, ShieldCheck, Sparkles, Check, Copy, Film, Info } from 'lucide-react'
import { extractDriveEmbedUrl } from './GoogleDrivePdfViewer'

export interface VideoItem {
  id: string
  title: string
  category: 'System Demo' | 'Employee Guide' | 'RTOM & Admin'
  driveUrl: string
  duration: string
  description: string
}

export const defaultDriveVideos: VideoItem[] = [
  {
    id: 'vid-qms-system-walkthrough',
    title: 'SLT Quarters Management System Complete Walkthrough Video',
    category: 'System Demo',
    driveUrl: 'https://drive.google.com/file/d/1V1_SLT_QMS_Full_Demo_VideoID/view?usp=sharing',
    duration: '04:45',
    description: 'Comprehensive video demonstration covering employee application submission, 6-stage mandatory Chief approval chain, quarters allocation, and rental deduction processing.'
  },
  {
    id: 'vid-employee-app-guide',
    title: 'How to Apply for Quarters & Track Approval Status',
    category: 'Employee Guide',
    driveUrl: 'https://drive.google.com/file/d/1V2_Employee_App_Tutorial_VideoID/view?usp=sharing',
    duration: '03:12',
    description: 'Step-by-step video guide for SLT employees on choosing allocatable quarters, estimating payroll deductions, and booking physical inspections.'
  },
  {
    id: 'vid-rtom-inspection-guide',
    title: 'RTOM & Admin Quarters Physical Inspection & Handover Video',
    category: 'RTOM & Admin',
    driveUrl: 'https://drive.google.com/file/d/1V3_RTOM_Inspection_VideoID/view?usp=sharing',
    duration: '05:20',
    description: 'Operational video standard for Estates Officers & RTOM Regional Officers on condition reporting, inventory verification, and occupancy handover.'
  }
]

export function GoogleDriveVideoPlayer({
  portalType = 'Both'
}: {
  portalType?: 'Admin' | 'Employee' | 'Both'
}) {
  const [selectedVideo, setSelectedVideo] = useState<VideoItem>(defaultDriveVideos[0])
  const [customVideoUrl, setCustomVideoUrl] = useState('')
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string>(() => extractDriveEmbedUrl(selectedVideo.driveUrl))
  const [isPlaying, setIsPlaying] = useState(true)
  const [copied, setCopied] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState('1.0x')
  const [isFullscreen, setIsFullscreen] = useState(false)

  const handleSelectVideo = (video: VideoItem) => {
    setSelectedVideo(video)
    setActiveEmbedUrl(extractDriveEmbedUrl(video.driveUrl))
    setCustomVideoUrl('')
    setIsPlaying(true)
  }

  const handleLoadCustomVideo = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customVideoUrl.trim()) return
    const embed = extractDriveEmbedUrl(customVideoUrl)
    setActiveEmbedUrl(embed)
    setSelectedVideo({
      id: 'custom-vid-' + Date.now(),
      title: 'Custom Google Drive Video Link',
      category: 'System Demo',
      driveUrl: customVideoUrl,
      duration: 'User Video',
      description: 'Loaded custom Google Drive video link.'
    })
    setIsPlaying(true)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(selectedVideo.driveUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-5 font-sans">
      {/* Header Banner */}
      <div className="rounded-3xl border border-line bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="blueprint absolute inset-0 pointer-events-none opacity-20" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black text-[#5ce09b] border border-emerald-400/30">
              <Film size={14} />
              Google Drive Video Player ({portalType} Portal)
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">System Walkthrough & Video Tutorial Hub</h2>
            <p className="text-xs sm:text-sm text-blue-100/90 font-medium max-w-2xl">
              Watch system walkthrough videos, application guides, and inspection tutorials stored on Google Drive with play/pause and fullscreen capabilities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
              {copied ? 'Link Copied!' : 'Copy Video Link'}
            </button>
            <a
              href={selectedVideo.driveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a94f] px-4 py-2 text-xs font-black text-white shadow-md hover:bg-[#008f43] transition-all"
            >
              <ExternalLink size={15} /> Open in Google Drive
            </a>
          </div>
        </div>
      </div>

      {/* Main Video & Selector Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Video Selector Sidebar */}
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-[#073b70] flex items-center gap-2 border-b border-line pb-2">
            <Video size={17} className="text-[#0066b3]" /> Select Tutorial Video
          </h3>

          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {defaultDriveVideos.map(vid => {
              const isSelected = selectedVideo.id === vid.id
              return (
                <button
                  key={vid.id}
                  onClick={() => handleSelectVideo(vid)}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs flex flex-col gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'border-[#0066b3] bg-blue-50/80 shadow-xs ring-1 ring-[#0066b3]/50'
                      : 'border-line bg-canvas/60 hover:bg-white hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <strong className={`font-extrabold leading-snug ${isSelected ? 'text-[#073b70]' : 'text-slate-800'}`}>
                      {vid.title}
                    </strong>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">
                      {vid.duration}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted font-medium line-clamp-2">{vid.description}</p>
                </button>
              )
            })}
          </div>

          {/* Custom Google Drive Video Link Form */}
          <form onSubmit={handleLoadCustomVideo} className="pt-3 border-t border-line space-y-2">
            <label className="block text-xs font-extrabold text-[#073b70]">
              Paste Your Google Drive Video Link:
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={customVideoUrl}
                onChange={e => setCustomVideoUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/.../view"
                className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-medium focus:border-[#0066b3] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#073b70] px-3 py-2 text-xs font-black text-white hover:bg-[#00508f] transition-all cursor-pointer"
              >
                Play
              </button>
            </div>
            <p className="text-[10px] text-muted font-bold flex items-center gap-1">
              <Info size={12} className="text-brand shrink-0" /> Make sure file sharing is set to "Anyone with the link".
            </p>
          </form>
        </div>

        {/* Video Player & Controls Display */}
        <div className={`lg:col-span-2 rounded-2xl border border-line bg-white p-4 shadow-sm space-y-3 flex flex-col ${isFullscreen ? 'fixed inset-2 z-[100] m-0 rounded-none bg-slate-950 p-6 shadow-2xl text-white' : ''}`}>
          {/* Header Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-emerald-100 text-emerald-800">
                <Video size={18} />
              </span>
              <div>
                <strong className="block text-xs sm:text-sm font-black text-[#073b70]">{selectedVideo.title}</strong>
                <span className="text-[11px] text-muted font-medium">Google Drive Embedded Stream</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black text-white transition-all cursor-pointer ${isPlaying ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#00a94f] hover:bg-[#008f43]'}`}
              >
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                {isPlaying ? 'Pause Stream' : 'Play Video'}
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#073b70] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#00508f] cursor-pointer"
              >
                <Maximize2 size={14} /> {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </button>
            </div>
          </div>

          {/* Embedded Player Container */}
          <div className="relative flex-1 min-h-[420px] w-full rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl grid place-items-center">
            {isPlaying ? (
              <iframe
                src={activeEmbedUrl}
                title={selectedVideo.title}
                className="size-full min-h-[440px] border-0"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="text-center p-8 space-y-3">
                <div className="grid size-16 place-items-center rounded-full bg-emerald-500/20 text-[#5ce09b] mx-auto border border-emerald-400/30">
                  <Play size={28} className="ml-1" />
                </div>
                <div>
                  <strong className="block text-lg font-black text-white">{selectedVideo.title}</strong>
                  <p className="text-xs text-slate-400 font-medium mt-1">Video Stream Paused. Click below to resume playback.</p>
                </div>
                <button
                  onClick={() => setIsPlaying(true)}
                  className="rounded-xl bg-[#00a94f] px-6 py-2.5 text-xs font-black text-white shadow-lg hover:bg-[#008f43] transition-all cursor-pointer"
                >
                  Resume Playback
                </button>
              </div>
            )}
          </div>

          {/* Video Description Footer */}
          <div className="rounded-xl bg-canvas p-3 border border-line space-y-1 text-xs">
            <div className="flex justify-between font-extrabold text-[#073b70]">
              <span>Video Overview & Description</span>
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Duration: {selectedVideo.duration}
              </span>
            </div>
            <p className="text-muted font-medium">{selectedVideo.description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
