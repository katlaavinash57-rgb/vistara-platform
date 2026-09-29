import { useState } from 'react'
import { FiUploadCloud, FiFileText, FiCheckCircle, FiDownload, FiStar, FiAlertCircle } from 'react-icons/fi'

export default function ResumePage({ user }) {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [atsScore, setAtsScore] = useState(84)

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedFile(file)
      setAnalyzing(true)
      setTimeout(() => {
        setAnalyzing(false)
        setAtsScore(86)
      }, 1200)
    }
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FiFileText className="text-indigo-400" /> Resume & Professional Dossier
        </h2>
        <p className="text-gray-400 text-xs mt-1">
          Store, analyze, and share your verified academic and industry resume.
        </p>
      </div>

      {/* Upload Zone */}
      <div className="bg-gray-900 border-2 border-dashed border-gray-700 hover:border-indigo-500 rounded-2xl p-8 text-center transition cursor-pointer relative">
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileUpload}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-2xl">
            <FiUploadCloud />
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold">
              {uploadedFile ? uploadedFile.name : 'Click or drag your PDF Resume here'}
            </h4>
            <p className="text-gray-500 text-xs mt-1">
              Supports standard ATS formats (PDF, DOCX up to 10MB)
            </p>
          </div>
          {uploadedFile && (
            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-medium">
              ✓ Uploaded & Scanned
            </span>
          )}
        </div>
      </div>

      {/* ATS & Skills Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* ATS Score Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 text-center flex flex-col items-center justify-center">
          <div className="w-24 h-24 rounded-full border-4 border-indigo-500 flex flex-col items-center justify-center mb-3">
            <span className="text-2xl font-black text-white">{atsScore}</span>
            <span className="text-[10px] text-gray-400 uppercase">/ 100</span>
          </div>
          <h4 className="text-white text-sm font-semibold">VISTARA ATS Index</h4>
          <p className="text-gray-500 text-xs mt-1">Excellent tier for Campus Placements</p>
        </div>

        {/* Matched Keywords */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:col-span-2">
          <h4 className="text-white text-sm font-semibold mb-3 flex items-center gap-2">
            <FiCheckCircle className="text-green-400" /> Detected Core Competencies
          </h4>
          <div className="flex flex-wrap gap-2 mb-4">
            {['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Bcrypt / JWT', 'Tailwind CSS', 'Git & GitHub', 'System Architecture'].map((k, i) => (
              <span key={i} className="bg-gray-800 border border-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-lg">
                ✓ {k}
              </span>
            ))}
          </div>

          <div className="bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3 flex items-start gap-2.5 text-xs text-indigo-300">
            <FiStar className="text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">KMEC Placement Recommendation</p>
              <p className="text-gray-400 mt-0.5">
                Resume aligns strongly with Software Engineer and Full-Stack MERN developer requirements.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Quick Action Button */}
      <div className="flex justify-end">
        <button
          onClick={() => alert('Downloading official VISTARA formatted CV...')}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition shadow"
        >
          <FiDownload size={15} /> Download Verified CV (PDF)
        </button>
      </div>

    </div>
  )
}
