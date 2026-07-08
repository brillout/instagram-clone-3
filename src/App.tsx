import { Route, Routes } from 'react-router-dom'
import { UIProvider } from './context/UIContext'
import Layout from './components/Layout'
import { PublicOnly, RequireAuth } from './components/RouteGuards'
import Login from './pages/Login'
import Register from './pages/Register'
import Feed from './pages/Feed'
import Explore from './pages/Explore'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import PostPage from './pages/PostPage'
import Saved from './pages/Saved'
import NotFound from './pages/NotFound'

function AppShell() {
  return (
    <UIProvider>
      <Layout />
    </UIProvider>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Feed />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/accounts/edit" element={<EditProfile />} />
          <Route path="/p/:id" element={<PostPage />} />
          <Route path="/:username" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
