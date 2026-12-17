import { useParams } from "react-router";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { Feed } from "../components/Feed";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../hooks/usePosts";
export function ProfilePage() {
  const { username = "" } = useParams();
  const { user } = useAuth();
  const { data: posts = [], isPending, error, refetch } = usePosts();
  const matching = posts.filter(post => post.author.username === username);
  const author = matching[0]?.author;
  const likes = matching.reduce((total, post) => total + post.likes, 0);
  return <Layout header={<Header />}><h2>{author?.displayName ?? `@${username}`}</h2>
    {author && <><p>@{author.username}</p><p>{author.bio}</p></>}
    {isPending ? <p>Chargement…</p> : error ? <div role="alert"><p>Impossible de charger le profil : {error.message}</p><button className="btn btn--outline" onClick={() => refetch()}>Réessayer</button></div> : <><p>{matching.length} post{matching.length > 1 ? "s" : ""} · {likes} like{likes > 1 ? "s" : ""}</p><Feed posts={matching} currentUserId={user?.id} emptyMessage="Aucun post pour l'instant" /></>}
  </Layout>;
}
