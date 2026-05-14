import { PostEditor } from '@/components/admin/PostEditor';

export default function NewPostPage() {
  return (
    <div>
      <h1 className="text-heading-2 text-text-primary mb-6">新建文章</h1>
      <PostEditor />
    </div>
  );
}
