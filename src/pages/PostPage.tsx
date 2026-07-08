import { useNavigate, useParams } from 'react-router-dom'
import PostModal from '../components/PostModal'

export default function PostPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  function close() {
    // Go back if we arrived here from within the app, otherwise land on the feed.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/')
  }

  if (!id || Number.isNaN(Number(id))) {
    navigate('/', { replace: true })
    return null
  }

  return <PostModal postId={Number(id)} onClose={close} />
}
