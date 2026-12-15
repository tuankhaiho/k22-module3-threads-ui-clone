import { useQuery } from "@tanstack/react-query";

const fetchPosts = async () => {
  const res = await fetch("https://threads.f8team.dev/api/posts/feed");
  return res.json();
};

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }
  return (
    <div>
      <div className="h-15 fixed top-0 w-148 grid place-items-center bg-bg-layout border-b border-border-feed">
        <h1 className="font-medium">Trang chủ</h1>
      </div>
      <div className="mt-15 p-4 border border-b-0 border-t-0  bg-white border-border-feed">
        {data?.data?.map((post) => (
          <div key={post.id} className="border-b border-border-feed py-4">
            <h2 className="font-medium">{post.title}</h2>
            <p>{post.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
