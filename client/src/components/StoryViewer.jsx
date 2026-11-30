import { ChartPreview } from "./ChartPreview.jsx";
import { ScrollRevealViewer } from "./ScrollRevealPreview.jsx";

// Displays a complete data story with its title, author, likes, and content blocks.
export function StoryViewer({
  title,
  blocks,
  dataset,
  author,
  likeCount = 0,
  isLiked = false,
  onToggleLike,
  likeDisabled = false,
}) {
  return (
    <main className="story-viewer">
      {/* Displays the story title, author, and like button. */}
      <header className="story-viewer-intro">
        <p className="story-kicker">DATA STORY</p>
        <h1>{title || "Untitled story"}</h1>

        {/* Display the author's profile link if a username exists. */}
        {author?.username && (
          <p className="story-author">
            By{" "}
            <a href={`/profile/${author.id}`}>
              {author.username}
            </a>
          </p>
        )}

        {/* Displays the like button and the total number of likes. */}
        <div className="story-like-section">
          <button
            className="story-like-button"
            type="button"
            onClick={onToggleLike}
            disabled={likeDisabled || !onToggleLike}
            title={isLiked ? "Unlike this story" : "Like this story"}
          >
            {isLiked ? "♥" : "♡"}
          </button>

          <span>{likeCount} likes</span>
        </div>
      </header>

      {/* Displays each content block in the story. */}
      <div className="story-viewer-blocks">
        {blocks.map((block) => (
          <section className="story-viewer-block" key={block.id}>
            {/* Display a text block with its title and body. */}
            {block.type === "text" && (
              <>
                <h2>{block.title}</h2>
                <p>{block.body}</p>
              </>
            )}

            {/* Display a chart using the selected dataset columns. */}
            {block.type === "chart" && (
              <ChartPreview
                rows={dataset?.rows ?? []}
                xColumn={block.xColumn}
                yColumn={block.yColumn}
                chartType={block.chartType}
                title={block.title}
              />
            )}

            {/* Display a scrollytelling block with its dataset. */}
            {block.type === "scrollytelling" && (
              <ScrollRevealViewer
                rows={dataset?.rows ?? []}
                block={block}
              />
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
