import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import JobSearch from './pages/JobSearch'
import JobDetails from './pages/JobDetails'
import RecommendedJobs from './pages/RecommendedJobs'
import SavedJobs from './pages/SavedJobs'
import ResumeManagement from './pages/ResumeManagement'
import ResumeCustomize from './pages/ResumeCustomize'
import CoverLetterGenerator from './pages/CoverLetterGenerator'
import ApplicationPrep from './pages/ApplicationPrep'
import ApplicationTracker from './pages/ApplicationTracker'
import CalendarFollowups from './pages/CalendarFollowups'
import ProfileSettings from './pages/ProfileSettings'
import JobSourceSettings from './pages/JobSourceSettings'
import AISettings from './pages/AISettings'
import GeneralSettings from './pages/GeneralSettings'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/jobs" element={<JobSearch />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/recommended" element={<RecommendedJobs />} />
        <Route path="/saved" element={<SavedJobs />} />
        <Route path="/resumes" element={<ResumeManagement />} />
        <Route path="/customize" element={<ResumeCustomize />} />
        <Route path="/cover-letter" element={<CoverLetterGenerator />} />
        <Route path="/prepare" element={<ApplicationPrep />} />
        <Route path="/tracker" element={<ApplicationTracker />} />
        <Route path="/calendar" element={<CalendarFollowups />} />
        <Route path="/profile" element={<ProfileSettings />} />
        <Route path="/sources" element={<JobSourceSettings />} />
        <Route path="/ai-settings" element={<AISettings />} />
        <Route path="/settings" element={<GeneralSettings />} />
      </Route>
    </Routes>
  )
}
