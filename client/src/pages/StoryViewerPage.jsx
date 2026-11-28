
import { useEffect, useState } from "react";
import { StoryViewer } from "../components/StoryViewer.jsx";
import { BrandMark } from "../components/BrandMark.jsx";
import { PersistentSiteNav } from "../components/PersistentSiteNav.jsx";
import { supabase } from "../lib/supabaseClient.js";

// Converts a database story block into the format used by StoryViewer.
function mapBlock(block) {
  return {
    id: block.id,
    type: block.block_type,
    title: block.content?.title ?? "",
    body: block.content?.body ?? "",
    chartType: block.content?.chartType ?? "bar",
    xColumn: block.content?.xColumn ?? "",
    yColumn: block.content?.yColumn ?? "",
    steps: block.content?.steps ?? []
  };
}

export function StoryViewerPage({ storyId }) {

  // Stores the story information and its loading status.
  const [state, setState] = useState({
    loading: true,
    error: "",
    story: null,
    author: null,
    blocks: [],
    dataset: null,
    likeCount: 0,
    isLiked: false,
  });

  // Stores the currently logged-in user.
  const [user, setUser] = useState(null);

  // Handles liking and unliking a story.
  async function handleToggleLike() {

    // Stop if the user is not logged in or no story is loaded.
    if (!user || !state.story) return;

    // Remove the like if the user already liked the story.
    // Otherwise, add a new like to the database.
    const { error } = state.isLiked
      ? await supabase
          .from("story_likes")
          .delete()
          .eq("story_id", state.story.id)
          .eq("user_id", user.id)
      : await supabase
          .from("story_likes")
          .insert({
            story_id: state.story.id,
            user_id: user.id,
          });

    // Stop if the database update fails.
    if (error) {
      console.error("Like update failed:", error.message);
      return;
    }

    // Update the like status and count on the page.
    setState((previous) => ({
      ...previous,
      isLiked: !previous.isLiked,
      likeCount: previous.likeCount + (previous.isLiked ? -1 : 1),
    }));
  }

  // Loads the story and related information when the page opens.
  useEffect(() => {
    let active = true;

    async function load() {

      // Get the published story from Supabase.
      const { data: story, error: storyError } = await supabase
        .from("stories")
        .select("id, title, description, published_at, author_id")
        .eq("id", storyId)
        .eq("status", "published")
        .maybeSingle();

      // Stop if the page is no longer active.
      if (!active) return;

      // Display an error if the story cannot be found.
      if (storyError || !story) {
        setState({
          loading: false,
          error: storyError?.message ?? "This story is not available.",
          story: null,
          blocks: [],
          dataset: null
        });
        return;
      }

      // Get the author's username from the profiles table.
      const { data: author, error: authorError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", story.author_id)
        .maybeSingle();

      if (authorError) {
        console.error("Author lookup failed:", authorError.message);
      }

      // Get the currently logged-in user.
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      if (!active) return;

      setUser(currentUser);

      // Get the total number of likes for this story.
      const { count: likeCount, error: likesError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (likesError) {
        console.error("Likes lookup failed:", likesError.message);
      }

      // Check whether the current user already liked this story.
      let isLiked = false;

      if (currentUser) {
        const { data: existingLike, error: existingLikeError } = await supabase
          .from("story_likes")
          .select("user_id")
          .eq("story_id", story.id)
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (existingLikeError) {
          console.error("Like status lookup failed:", existingLikeError.message);
        }

        // Set the like status based on whether a record exists.
        isLiked = !!existingLike;
      }

      // Load the story blocks and dataset at the same time.
      const [
        { data: blocks, error: blocksError },
        { data: dataset, error: datasetError }
      ] = await Promise.all([

        // Get the story content and sort it by position.
        supabase
          .from("story_blocks")
          .select("id, block_type, content, position")
          .eq("story_id", storyId)
          .order("position", { ascending: true }),

        // Get the uploaded dataset information.
        supabase
          .from("story_datasets")
          .select("source_filename, columns, processed_data, row_count")
          .eq("story_id", storyId)
          .maybeSingle(),

      ]);

      if (!active) return;

      // Display an error if the story blocks or dataset fail to load.
      if (blocksError || datasetError) {
        setState({
          loading: false,
          error: blocksError?.message ?? datasetError?.message ?? "Could not load this story.",
          story: null,
          blocks: [],
          dataset: null
        });
        return;
      }

      // Save all loaded information so it can be displayed on the page.
      setState({
        loading: false,
        error: "",
        story,
        author,

        // Convert the database blocks into the format used by StoryViewer.
        blocks: (blocks ?? []).map(mapBlock),

        // Organize the dataset information for the story viewer.
        dataset: dataset ? {
          name: dataset.source_filename,
          columns: dataset.columns ?? [],
          rows: dataset.processed_data?.rows ?? [],
          rowCount: dataset.row_count ?? 0
        } : null,

        // Save the story's like count and current user's like status.
        likeCount: likeCount ?? 0,
        isLiked,
      });
    }

    // Start loading the story.
    load();

    // Prevent state updates if the page is no longer active.
    return () => {
      active = false;
    };

  }, [storyId]);

  // Display a loading message while the story is being retrieved.
  if (state.loading) {
    return <div className="auth-loading">Loading story...</div>;
  }

  // Display an error message if the story cannot be loaded.
  if (state.error) {
    return (
      <main className="story-auth-gate">
        <h1>Story unavailable</h1>
        <p>{state.error}</p>
      </main>
    );
  }

  // Display the story page after all information has loaded.
  return (
    <>
      {/* Header containing the DataOwls logo and navigation. */}
      <header className="story-reader-header">
        <BrandMark />

        <PersistentSiteNav
          onNavigate={(path) => {
            // Update the browser URL and notify the app about navigation.
            window.history.pushState({}, "", path);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }}
        />
      </header>

      {/* Pass the loaded story information to the StoryViewer component. */}
      <StoryViewer
        title={state.story.title}
        blocks={state.blocks}
        dataset={state.dataset}

        // Include the author's username and ID.
        author={state.author ? { ...state.author, id: state.story.author_id } : null}

        // Pass the like information and like button handler.
        likeCount={state.likeCount}
        isLiked={state.isLiked}
        onToggleLike={handleToggleLike}

        // Disable liking when the user is not logged in.
        likeDisabled={!user}
      />
    </>
  );
}
