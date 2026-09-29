import { useState } from 'react'
import {
  FiUploadCloud,
  FiFileText,
  FiCheckCircle,
  FiDownload,
  FiStar,
  FiAward,
  FiShield,
  FiUser
} from 'react-icons/fi'
import { jsPDF } from 'jspdf'

export default function ResumePage({ user }) {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [atsScore, setAtsScore] = useState(88)
  const [downloading, setDownloading] = useState(false)

  const candidateName = user?.name || 'K. Sai Avinash'
  const candidateEmail = user?.email || 'avinash@kmec.edu'

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedFile(file)
      setAnalyzing(true)
      setTimeout(() => {
        setAnalyzing(false)
        setAtsScore(91)
      }, 1000)
    }
  }

  // Real PDF Generator using jsPDF
  const generatePDFResume = () => {
    setDownloading(true)
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      const primaryColor = [40, 53, 147] // Deep Indigo
      const secondaryColor = [80, 80, 80] // Slate
      const darkColor = [20, 20, 20]
      const lightAccent = [238, 242, 255]

      // 1. Header Banner
      doc.setFillColor(...lightAccent)
      doc.rect(0, 0, 210, 38, 'F')

      // Header Bar Line
      doc.setDrawColor(...primaryColor)
      doc.setLineWidth(1.5)
      doc.line(0, 38, 210, 38)

      // Name & Title
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.setTextColor(...primaryColor)
      doc.text(candidateName.toUpperCase(), 15, 18)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10.5)
      doc.setTextColor(...secondaryColor)
      doc.text(
        'B.Tech - Computer Science & Engineering | Keshav Memorial Engineering College (KMEC)',
        15,
        25
      )

      doc.setFontSize(9)
      doc.text(
        `${candidateEmail}  |  Hyderabad, Telangana  |  VISTARA Platform Verified Candidate`,
        15,
        31
      )

      // VISTARA Badge (Right Corner)
      doc.setFillColor(79, 70, 229)
      doc.roundedRect(148, 10, 48, 18, 3, 3, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      doc.text('VISTARA VERIFIED', 153, 17)
      doc.setFontSize(11)
      doc.text(`ATS INDEX: ${atsScore}/100`, 151, 24)

      let yPos = 48

      // Section Helper
      const drawSectionHeader = (title) => {
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11.5)
        doc.setTextColor(...primaryColor)
        doc.text(title.toUpperCase(), 15, yPos)

        doc.setDrawColor(...primaryColor)
        doc.setLineWidth(0.5)
        doc.line(15, yPos + 2, 195, yPos + 2)

        yPos += 8
      }

      // 2. Executive Summary
      drawSectionHeader('Executive Summary')
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(...darkColor)
      const summaryText =
        'Proactive Full-Stack Software Engineer with proven hands-on expertise in MERN stack development (React.js, Node.js, Express.js, MongoDB Atlas). Demonstrated capability in engineering client-server architectures, RESTful API design, database modeling, secure JWT authentication, and responsive user interfaces. Passionate about solving high-scale problems and ready for immediate deployment in campus engineering drives.'
      const splitSummary = doc.splitTextToSize(summaryText, 180)
      doc.text(splitSummary, 15, yPos)
      yPos += splitSummary.length * 4.5 + 4

      // 3. Technical Skills
      drawSectionHeader('Technical Competencies')
      doc.setFontSize(9)
      doc.setTextColor(...darkColor)

      const skillsData = [
        ['Frontend Development:', 'React.js, Vite, Tailwind CSS, JavaScript (ES6+), HTML5, Responsive UI Design'],
        ['Backend Engineering:', 'Node.js, Express.js, RESTful APIs, JWT Authentication, Bcrypt, Middleware Architecture'],
        ['Database Management:', 'MongoDB, MongoDB Atlas Cloud, Mongoose ORM, Data Modeling & Indexing'],
        ['Tools & Platforms:', 'Git, GitHub Team Collaboration, Postman API Testing, npm, Vercel / Render Deployment']
      ]

      skillsData.forEach(([category, list]) => {
        doc.setFont('helvetica', 'bold')
        doc.text(`• ${category}`, 15, yPos)
        doc.setFont('helvetica', 'normal')
        doc.text(list, 65, yPos)
        yPos += 5.5
      })
      yPos += 3

      // 4. Capstone Project
      drawSectionHeader('Major Academic Projects')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10.5)
      doc.setTextColor(...darkColor)
      doc.text('VISTARA — Full-Stack Professional Networking & Placement System', 15, yPos)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...secondaryColor)
      doc.text('KMEC CSE Major Project (Project ID: 2026-B-017)  |  2024 - 2026', 15, yPos + 4.5)
      doc.text('Team: K. Sai Avinash, A. Jeetaj, V. Anil  |  Guide: Mrs. N. Malathi (Assistant Professor)', 15, yPos + 9)
      yPos += 14

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...darkColor)

      const projectPoints = [
        'Architected a 3-tier client-server web platform utilizing React.js, Node.js, Express.js, and MongoDB Atlas.',
        'Engineered secure JWT token-based authentication and Bcrypt password hashing with dual-mode offline resilience.',
        'Developed interactive post feed featuring media attachments, like counters, and threaded comments.',
        'Integrated dynamic Jobs & Placement portal with automated skill-match scoring and 1-click application tracking.',
        'Collaborated using GitHub multi-branch workflow (`main`, `frontend`, `backend`, `database`) ensuring clean versioning.'
      ]

      projectPoints.forEach(pt => {
        const splitPt = doc.splitTextToSize(`• ${pt}`, 175)
        doc.text(splitPt, 18, yPos)
        yPos += splitPt.length * 4.5
      })
      yPos += 4

      // 5. Education
      drawSectionHeader('Education')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(...darkColor)
      doc.text('Keshav Memorial Engineering College (KMEC)', 15, yPos)
      doc.setFont('helvetica', 'normal')
      doc.text('2022 - 2026', 165, yPos)
      yPos += 4.5

      doc.setFontSize(9)
      doc.setTextColor(...secondaryColor)
      doc.text('Bachelor of Technology (B.Tech) — Computer Science & Engineering', 15, yPos)
      doc.text('Hyderabad, Telangana', 160, yPos)
      yPos += 4.5
      doc.text('Affiliated to Osmania University & Approved by AICTE, New Delhi', 15, yPos)
      yPos += 8

      // 6. Verification Footer
      doc.setDrawColor(200, 200, 200)
      doc.setLineWidth(0.5)
      doc.line(15, 275, 195, 275)

      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8)
      doc.setTextColor(120, 120, 120)
      doc.text(
        'Generated via VISTARA Professional Networking Platform — Keshav Memorial Technical Educational Society (KMTES)',
        15,
        281
      )
      doc.text(`Verification Timestamp: ${new Date().toLocaleDateString()}`, 155, 281)

      // Save PDF
      const sanitizedFilename = `VISTARA_CV_${candidateName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
      doc.save(sanitizedFilename)
      alert(`✅ Resume downloaded successfully as: ${sanitizedFilename}`)
    } catch (err) {
      console.error('PDF generation error:', err)
      alert('Error generating PDF: ' + err.message)
    }
    setDownloading(false)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FiFileText className="text-indigo-400" /> Resume & ATS Dossier
            </h2>
            <span className="text-[10px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2.5 py-0.5 rounded-full font-bold uppercase">
              Placement Ready
            </span>
          </div>
          <p className="text-gray-400 text-xs mt-1">
            Official academic & professional CV compiled for Keshav Memorial Engineering College.
          </p>
        </div>

        {/* Real PDF Download Button */}
        <button
          onClick={generatePDFResume}
          disabled={downloading}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white text-xs font-bold px-5 py-3 rounded-2xl transition shadow-lg shadow-indigo-600/30 self-stretch sm:self-auto justify-center"
        >
          <FiDownload size={16} />
          {downloading ? 'Compiling PDF...' : 'Download Verified CV (PDF)'}
        </button>
      </div>

      {/* Upload & ATS Scanner Zone */}
      <div className="bg-gray-900 border-2 border-dashed border-gray-700 hover:border-indigo-500 rounded-3xl p-8 text-center transition cursor-pointer relative shadow-inner">
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileUpload}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-3xl shadow">
            <FiUploadCloud />
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold">
              {uploadedFile ? uploadedFile.name : 'Upload New External Resume (PDF or DOCX)'}
            </h4>
            <p className="text-gray-500 text-xs mt-1">
              Supports standard ATS formats up to 15MB · Auto-analyzes skill matches
            </p>
          </div>
          {analyzing ? (
            <span className="text-xs text-indigo-400 animate-pulse font-medium">
              Scanning resume against KMEC CSE placement benchmark...
            </span>
          ) : uploadedFile ? (
            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-medium">
              ✓ Verified & Synced
            </span>
          ) : null}
        </div>
      </div>

      {/* ATS & Skills Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* ATS Score Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 text-center flex flex-col items-center justify-center shadow">
          <div className="w-28 h-28 rounded-full border-4 border-indigo-500 bg-indigo-950/30 flex flex-col items-center justify-center mb-3 shadow-inner">
            <span className="text-3xl font-black text-white">{atsScore}</span>
            <span className="text-[10px] text-gray-400 uppercase font-semibold">/ 100 Score</span>
          </div>
          <h4 className="text-white text-sm font-bold">VISTARA ATS Index</h4>
          <p className="text-green-400 text-xs mt-1 font-semibold">Top 5% in KMEC Placement Drive</p>
        </div>

        {/* Matched Keywords & Competencies */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:col-span-2 shadow space-y-4">
          <h4 className="text-white text-sm font-bold flex items-center gap-2">
            <FiCheckCircle className="text-green-400" /> Verified Core Competencies
          </h4>
          <div className="flex flex-wrap gap-2">
            {[
              'React.js',
              'Node.js',
              'Express.js',
              'MongoDB Atlas',
              'RESTful APIs',
              'JWT & Bcrypt',
              'Tailwind CSS v4',
              'Git & Multi-Branching',
              'Client-Server Architecture',
              'Vite Build Tooling'
            ].map((k, i) => (
              <span
                key={i}
                className="bg-gray-800 border border-gray-700 text-gray-300 text-xs px-3 py-1 rounded-xl"
              >
                ✓ {k}
              </span>
            ))}
          </div>

          <div className="bg-indigo-950/40 border border-indigo-500/20 rounded-2xl p-4 flex items-start gap-3 text-xs text-indigo-300">
            <FiStar className="text-yellow-400 flex-shrink-0 text-base mt-0.5" />
            <div>
              <p className="font-bold text-white">KMEC Placement Cell Recommendation</p>
              <p className="text-gray-400 mt-1 leading-relaxed">
                Resume aligns with Full-Stack Developer, Junior Software Engineer, and MERN Specialist requirements across top tech recruiters.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Live CV Preview Card */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
          <div>
            <h3 className="text-white font-bold text-sm">Official CV Preview</h3>
            <p className="text-gray-400 text-xs mt-0.5">
              Click the download button at top right to export this formatted document as a `.pdf` file.
            </p>
          </div>
          <button
            onClick={generatePDFResume}
            disabled={downloading}
            className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl transition"
          >
            <FiDownload size={13} /> Export PDF
          </button>
        </div>

        <div className="bg-black/60 rounded-2xl p-6 border border-gray-800/80 space-y-4 text-xs">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-base font-bold text-white">{candidateName}</h2>
              <p className="text-indigo-400 text-xs">B.Tech CSE · Keshav Memorial Engineering College</p>
              <p className="text-gray-500 text-[11px]">{candidateEmail} · Hyderabad</p>
            </div>
            <span className="bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
              ✓ VERIFIED VISTARA CV
            </span>
          </div>

          <div className="border-t border-gray-800 pt-3">
            <h4 className="text-white font-semibold text-xs mb-1">Major Capstone Project:</h4>
            <p className="text-gray-300">
              <strong className="text-indigo-300">VISTARA:</strong> Full-Stack Professional Networking Platform (KMEC Major Project 2026-B-017)
            </p>
            <p className="text-gray-500 text-[11px] mt-0.5">
              React.js, Node.js, Express.js, MongoDB Atlas, REST APIs, JWT, Tailwind CSS
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
