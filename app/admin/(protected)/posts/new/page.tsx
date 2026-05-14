import { PostEditor } from '@/components/admin/PostEditor';

export default function NewPostPage() {
  return (
    <div>
      <h1 className="mb-6 text-heading-2 text-text-primary">新建文章</h1>
      <PostEditor />
    </div>
  );
}
