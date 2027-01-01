import { Link } from 'react-router-dom';
import type { BlogPost } from '@/data/hub';
import { blogImage } from './hubPosts';
import styles from './Hub.module.css';

/** A Latest Blog Posts card: the picture with the title over its foot, as in the frame. */
export function BlogCard({ post, wide = false }: { post: BlogPost; wide?: boolean }) {
  const image = blogImage(post);
  return (
    <Link
      to={`/hub/blog/${post.id}`}
      className={[styles.blogCard, wide && styles.blogCardWide].filter(Boolean).join(' ')}
    >
      {image && (
        <img src={image} alt="" className={styles.blogPhoto} loading="lazy" decoding="async" />
      )}
      <span className={styles.blogText}>
        <span className={styles.blogTitle}>{post.title}</span>
        {wide && (
          <>
            <span className={styles.blogSummary}>{post.summary}</span>
            <span className={styles.blogSummary}>{post.minutes} min read</span>
          </>
        )}
      </span>
    </Link>
  );
}
