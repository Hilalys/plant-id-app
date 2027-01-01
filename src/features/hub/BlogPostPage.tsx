import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { ListRow } from '@/design-system/components/ListRow';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { getPlant, plantPhoto } from '@/data/plants';
import { blogImage, getBlogPost } from './hubPosts';
import styles from './Hub.module.css';

/** A Hub blog post: picture, title, sections, and the plants it mentions. */
export function BlogPostPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const post = getBlogPost(id);
  const goBack = () => (location.key === 'default' ? navigate('/hub?tab=blog') : navigate(-1));

  if (!post) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Blog post not found" onBack={goBack} />
        <EmptyState>
          <p>We don’t have this blog post. The link may be mistyped.</p>
          <ButtonLink to="/hub?tab=blog">See all blog posts</ButtonLink>
        </EmptyState>
      </main>
    );
  }

  const image = blogImage(post);
  const plants = post.relatedPlants.flatMap((plantId) => {
    const plant = getPlant(plantId);
    return plant ? [plant] : [];
  });

  return (
    <main className={styles.page}>
      <ScreenHeader title="Blog" onBack={goBack} />
      <article className={styles.article}>
        {image && <img src={image} alt="" className={styles.articlePhoto} />}
        <h2 className={styles.articleTitle}>{post.title}</h2>
        <p className={styles.muted}>
          {post.authorName} · {post.minutes} min read
        </p>
        <p className={styles.articleSummary}>{post.summary}</p>
        {post.sections.map((section) => (
          <section key={section.heading} className={styles.articleSection}>
            <h3 className={styles.articleHeading}>{section.heading}</h3>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        {post.tool && (
          <ButtonLink to={post.tool.to} variant="secondary" fullWidth>
            {post.tool.label}
          </ButtonLink>
        )}
      </article>
      {plants.length > 0 && (
        <section aria-labelledby="blog-plants" className={styles.stack}>
          <h2 id="blog-plants" className={styles.sectionTitle}>
            Plants in this post
          </h2>
          <ul className={styles.list}>
            {plants.map((plant) => (
              <li key={plant.id}>
                <ListRow
                  to={`/plants/${plant.id}`}
                  title={plant.commonName}
                  subtitle={plant.scientificName}
                  imageSrc={plantPhoto(plant)?.src}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
