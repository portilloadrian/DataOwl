import { useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "../lib/supabaseClient.js";
import StoryChart from "../components/StoryChart";
import homeMarkup from "./content/home.html?raw";
import discoverMarkup from "./content/discover.html?raw";
import loginMarkup from "./content/login.html?raw";
import profileMarkup from "./content/profile.html?raw";
import signupMarkup from "./content/signup.html?raw";
import owlMark from "../assets/owl-d.png";
import uploadIcon from "../assets/upload icon.png";
import logoImage from "../assets/dataowls-logo.jpg";
import pinnedIcon from "../assets/pinned.png";
import collaboratedIcon from "../assets/collaborated.png";
import soloIcon from "../assets/solo.png";
import postsIcon from "../assets/posts.png";
import repostsIcon from "../assets/reposts.png";
import savedIcon from "../assets/saved.png";
import icon7392195 from "../assets/noun_Owl_7392195.svg";
import icon7417114 from "../assets/noun_Owl_7417114.svg";
import icon7562088 from "../assets/noun_Owl_7562088.svg";
import icon7834524 from "../assets/noun_Owl_7834524.svg";
import searchMarkup from "./content/search.html?raw";
import food1 from "../assets/food-1.jfif";
import food2 from "../assets/food-2.jfif";
import food3 from "../assets/food-3.jfif";
import food4 from "../assets/food-4.jfif";

// Connects each page name to its corresponding HTML template.
const markupByPage = {
  home: homeMarkup,
  discover: discoverMarkup,
  login: loginMarkup,
  profile: profileMarkup,
  signup: signupMarkup,
  search: searchMarkup,
};

// Local storage keys used to remember searches and recently viewed stories.
const recentSearchesKey = "dataowls-recent-searches";
const recentlyViewedKey = "dataowls-recently-viewed";

// HTML for the search bar that is added to pages that do not already have one.
const persistentSearchMarkup = `<div class="search-combobox" id="searchCombobox"><div class="search-input-wrapper"><svg class="search-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><input type="text" class="search-input" placeholder="Search datasets, people, or posts..." aria-label="Search" aria-expanded="false" aria-controls="searchDropdown" /></div><div class="search-dropdown" id="searchDropdown" role="listbox"><div class="dropdown-header"><span class="header-title">Recent</span><button type="button" class="clear-btn">Clear all</button></div><div class="recent-people-row"></div><ul class="query-list recent-queries"></ul><div class="dropdown-header section-divider"><span class="header-title">Try searching for</span></div><ul class="query-list suggested-queries"><li class="query-item"><span class="query-text">usa gdp 2024</span></li><li class="query-item"><span class="query-text">climate trends dataset</span></li><li class="query-item"><span class="query-text">college tuition over time</span></li><li class="query-item"><span class="query-text">favorite foods survey</span></li></ul></div></div>`;

// Updates image paths and old HTML links so they work inside the React application.
// Also changes the navigation depending on whether a user is logged in.
function rewriteMarkup(markup, user) {
  // Selects the owl icon assigned to the logged-in user.
  const assignedIcon = {
    "noun_Owl_7392195.svg": icon7392195,
    "noun_Owl_7417114.svg": icon7417114,
    "noun_Owl_7562088.svg": icon7562088,
    "noun_Owl_7834524.svg": icon7834524
  }[user?.user_metadata?.icon_key];

  // Replaces image paths and HTML links with paths that work in React.
  let rewritten = markup
    .replaceAll('src="../assets/owl-d.png"', `src="${owlMark}"`)
    .replaceAll('src="assets/owl-d.png"', `src="${owlMark}"`)
    .replaceAll('src="owl.png"', `src="${assignedIcon ?? owlMark}"`)
    .replaceAll('src="assets/upload icon.png"', `src="${uploadIcon}"`)
    .replaceAll('src="assets/food-1.jfif"', `src="${food1}"`)
    .replaceAll('src="assets/food-2.jfif"', `src="${food2}"`)
    .replaceAll('src="assets/food-3.jfif"', `src="${food3}"`)
    .replaceAll('src="assets/food-4.jfif"', `src="${food4}"`)
    .replaceAll('src="../assets/dataowls-logo.jpg"', `src="${assignedIcon ?? logoImage}"`)
    .replaceAll('src="assets/dataowls-logo.jpg"', `src="${logoImage}"`)
    .replaceAll('src="../assets/pinned.png"', `src="${pinnedIcon}"`)
    .replaceAll('src="pinned.png"', `src="${pinnedIcon}"`)
    .replaceAll('src="../assets/collaborated.png"', `src="${collaboratedIcon}"`)
    .replaceAll('src="collaborated.png"', `src="${collaboratedIcon}"`)
    .replaceAll('src="../assets/solo.png"', `src="${soloIcon}"`)
    .replaceAll('src="solo.png"', `src="${soloIcon}"`)
    .replaceAll('src="../assets/posts.png"', `src="${postsIcon}"`)
    .replaceAll('src="posts.png"', `src="${postsIcon}"`)
    .replaceAll('src="../assets/reposts.png"', `src="${repostsIcon}"`)
    .replaceAll('src="reposts.png"', `src="${repostsIcon}"`)
    .replaceAll('src="../assets/saved.png"', `src="${savedIcon}"`)
    .replaceAll('src="saved.png"', `src="${savedIcon}"`)
    .replaceAll("../index.html#featured-stories", "/#featured-stories")
    .replaceAll("../index.html", "/")
    .replaceAll("pages/discover.html", "/discover")
    .replaceAll("pages/login.html", "/login")
    .replaceAll("pages/signup.html", "/signup")
    .replaceAll("pages/profile.html", "/profile")
    .replaceAll("discover.html", "/discover")
    .replaceAll("login.html", "/login")
    .replaceAll("signup.html", "/signup")
    .replaceAll("profile.html", "/profile");

  // Adds the shared search bar if the page does not already have one.
  if (!rewritten.includes("search-combobox")) {
    rewritten = rewritten.replace("</nav>", `${persistentSearchMarkup}</nav>`);
  }

  // Replaces Login and Sign Up with Sign Out when a user is logged in.
  // Also adds a shortcut for creating a new story.
  if (user && rewritten.includes('class="auth-acts"')) {
    rewritten = rewritten.replace(
      /<a class="login-button[^"]*"[\s\S]*?<\/a>\s*<a class="signup-button[^"]*"[\s\S]*?<\/a>/,
      '<button class="signout-button" type="button">Sign Out</button>'
    );

    rewritten = rewritten.replace(
      '<div class="auth-acts" aria-label="Account actions">',
      '<div class="auth-acts" aria-label="Account actions"><a class="create-story-link" href="/stories/new">Create a story</a>'
    );
  }

  return rewritten;
}

// Key used to remember whether the user has cleared their recent searches.
const CLEARED_KEY = "dataowls-recent-cleared";

// Removes recent searches from the dropdown while keeping suggested searches.
function clearRecent(container) {
  container.querySelector(".recent-people-row")?.remove();
  container.querySelector(".recent-queries")?.remove();
  container.querySelector(".clear-btn")?.remove();

  if (!container.querySelector(".recent-empty")) {
    const msg = document.createElement("p");
    msg.className = "recent-empty";
    msg.textContent = "No recent searches";
    container.querySelector(".dropdown-header")?.after(msg);
  }
}

// Reads a saved list from local storage.
// Returns an empty list if nothing is saved or the stored data is invalid.
function readList(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

// Displays the user's previous searches in the search dropdown.
function applySearchHistory(container) {
  container.querySelector(".recent-people-row")?.replaceChildren();

  const list = container.querySelector(".recent-queries");
  if (!list) return;

  list.replaceChildren();

  readList(recentSearchesKey).slice(0, 5).forEach((query) => {
    const item = document.createElement("li");
    item.className = "query-item";

    const text = document.createElement("span");
    text.className = "query-text";
    text.textContent = query;

    item.append(text);
    list.append(item);
  });
}

// Displays the five most recently viewed stories on the homepage.
function applyRecentlyViewed(container) {
  const list = container.querySelector(".history-list");
  if (!list) return;

  list.replaceChildren();

  const items = readList(recentlyViewedKey);

  // Shows a message when the user has not opened any stories yet.
  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "Stories you open will appear here.";
    list.append(empty);
    return;
  }

  // Adds each recently viewed story to the list.
  items.slice(0, 5).forEach((item) => {
    const row = document.createElement("li");

    const title = document.createElement("span");
    title.className = "history-post";
    title.textContent = item.title;

    const user = document.createElement("span");
    user.className = "history-user";
    user.textContent = item.user;

    row.append(title, user);
    list.append(row);
  });
}

// Published stories for Discover (rendered with textContent: titles are user input).
async function loadPublishedStories() {
  const { data, error } = await supabase.from("stories").select("id, title, description, story_topics(topics(name))").eq("status", "published").order("published_at", { ascending: false }).limit(12);
  return error ? [] : data ?? [];
}

function storyCard(story) {
  const names = (story.story_topics ?? []).map((row) => row.topics?.name).filter(Boolean);
  const link = document.createElement("a");
  link.href = `/stories/${story.id}`;
  link.className = "story-card story-card--link";
  link.dataset.topics = names.map((name) => name.toLowerCase()).join(",");
  const body = document.createElement("div");
  body.className = "story-card__body";
  const category = document.createElement("span");
  category.className = "story-category";
  category.textContent = (names[0] ?? "Story").toUpperCase();
  const title = document.createElement("h3");
  title.textContent = story.title;
  const summary = document.createElement("p");
  summary.className = "story-summary";
  summary.textContent = story.description ?? "";
  body.append(category, title, summary);
  link.append(body);
  return link;
}

// Main component that displays the HTML templates and connects them to React and Supabase.
export function StaticPrototypePage({ page, user, profileId, onNavigate }) {
  // Gets the correct HTML template and updates it for the current user.
  const markup = useMemo(
    () => rewriteMarkup(markupByPage[page], user),
    [page, user]
  );

  // Gives JavaScript access to the HTML currently displayed on the page.
  const containerRef = useRef(null);

  // HOMEPAGE: Loads the featured story and its information from Supabase.
  useEffect(() => {
    if (page !== "home") return;

    let chartRoot = null;
    let featuredPost = null;
    let openFeaturedStory = null;
    let cancelled = false;
    let featuredLikeButton = null;
    let handleFeaturedLike = null;

    // Retrieves the published featured story and its related information.
    async function loadFeaturedStory() {
      const { data: stories, error: storyError } = await supabase
        .from("stories")
        .select("id, title, status, author_id, view_count")
        .eq("status", "published")
        .eq("id", "27264d1f-56eb-45e8-b25a-99ca6540a54c")
        .limit(1);

      if (storyError) {
        console.error("Story lookup failed:", storyError.message);
        return;
      }

      if (!stories?.length || cancelled) return;

      const story = stories[0];

      // Gets the total number of likes for the featured story.
      const { count: likeCount, error: likesError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (likesError) {
        console.error("Likes lookup failed:", likesError.message);
      }

      // Loads the content blocks saved for this story.
      const { data: blocks, error: blocksError } = await supabase
        .from("story_blocks")
        .select("id, story_id, position, block_type, content")
        .eq("story_id", story.id)
        .order("position");

      if (blocksError) {
        console.error("Story blocks lookup failed:", blocksError.message);
        return;
      }

      // Finds the chart block that will be displayed on the homepage.
      const chartBlock = blocks?.find(
        (block) => block.block_type === "chart"
      );

      if (!chartBlock) {
        console.error("No chart block found for this story.");
        return;
      }

      // Loads the dataset connected to the featured story.
      const { data: datasets, error: datasetsError } = await supabase
        .from("story_datasets")
        .select("id, story_id, source_filename, processed_data")
        .eq("story_id", story.id);

      if (datasetsError) {
        console.error("Dataset lookup failed:", datasetsError.message);
        return;
      }

      const rows = datasets?.[0]?.processed_data?.rows;

      if (!rows?.length || cancelled) {
        console.error("No dataset rows found.");
        return;
      }

      // Finds the first featured story card in the homepage HTML.
      const firstPost = containerRef.current?.querySelector(
        "#featured-stories .post"
      );

      // Finds the elements where the view and like counts are displayed.
      const viewCountElement = firstPost?.querySelector("#featured-view-count");
      const likeCountElement = firstPost?.querySelector("#featured-like-count");

      // Displays the story's current view count.
      if (viewCountElement) {
        viewCountElement.textContent = (story.view_count ?? 0).toLocaleString();
      }

      // Displays the story's current like count.
      if (likeCountElement) {
        likeCountElement.textContent = (likeCount ?? 0).toLocaleString();
      }

      // Finds the like button and heart icon inside the featured story card.
      const likeButton = firstPost?.querySelector("#featured-like-button");
      const likeIcon = firstPost?.querySelector("#featured-like-icon");

      if (likeButton && likeIcon) {
        featuredLikeButton = likeButton;

        // Logged-out users are redirected to login when they click like.
        if (!user) {
          likeButton.disabled = false;
          likeButton.title = "Log in to like this story";
          handleFeaturedLike = (event) => {
            event.stopPropagation();
            onNavigate("/login");
          };
          likeButton.addEventListener("click", handleFeaturedLike);
          likeIcon.textContent = "♡";
        } else {
          // Checks whether the current user already liked this story.
          const { data: existingLike, error: existingLikeError } = await supabase
            .from("story_likes")
            .select("user_id")
            .eq("story_id", story.id)
            .eq("user_id", user.id)
            .maybeSingle();

          if (existingLikeError) {
            console.error("Like status lookup failed:", existingLikeError.message);
          }

          let isLiked = !!existingLike;

          // Displays the correct heart depending on the user's like status.
          likeIcon.textContent = isLiked ? "♥" : "♡";

          likeButton.disabled = false;
          likeButton.title = isLiked ? "Unlike this story" : "Like this story";

          // Handles liking and unliking the featured story.
          handleFeaturedLike = async (event) => {
            event.stopPropagation();

            likeButton.disabled = true;

            if (isLiked) {
              // Removes the user's like from Supabase.
              const { error } = await supabase
                .from("story_likes")
                .delete()
                .eq("story_id", story.id)
                .eq("user_id", user.id);

              if (error) {
                console.error("Unlike failed:", error.message);
              } else {
                isLiked = false;
              }
            } else {
              // Adds the user's like to Supabase.
              const { error } = await supabase
                .from("story_likes")
                .insert({
                  story_id: story.id,
                  user_id: user.id,
                });

              if (error) {
                console.error("Like failed:", error.message);
              } else {
                isLiked = true;
              }
            }

            // Refreshes the like count and heart after the database update.
            if (!cancelled) {
              const { count, error } = await supabase
                .from("story_likes")
                .select("*", { count: "exact", head: true })
                .eq("story_id", story.id);

              if (error) {
                console.error("Like count update failed:", error.message);
              } else {
                if (likeCountElement) {
                  likeCountElement.textContent = (count ?? 0).toLocaleString();
                }
              }

              likeIcon.textContent = isLiked ? "♥" : "♡";
              likeButton.title = isLiked ? "Unlike this story" : "Like this story";
              likeButton.disabled = false;
            }
          };

          likeButton.addEventListener("click", handleFeaturedLike);
        }
      }

      if (!firstPost) return;

      featuredPost = firstPost;
      firstPost.style.cursor = "pointer";

     // Opens the individual story page when the featured card is clicked.
// Also records a view in Supabase.
openFeaturedStory = async (event) => {
  // Prevents the story from opening when the user clicks a button or link.
  if (event.target.closest("button, a, .username")) return;

  const { error } = await supabase.rpc(
    "increment_story_view",
    { story_uuid: story.id }
  );

  if (error) {
    console.error("View count update failed:", error.message);
    return;
  }

  onNavigate(`/stories/${story.id}`);
};
      firstPost.addEventListener("click", openFeaturedStory);

      // Finds the title, author, and chart elements inside the featured card.
      const usernameElement = firstPost.querySelector(".username");
      const titleElement = firstPost.querySelector(".post-title");
      const chartElement = firstPost.querySelector("#car-price-chart");

      // Replaces the placeholder title with the real story title.
      if (titleElement) {
        titleElement.textContent = story.title;
      }

      // Loads the author's username from the profiles table.
      if (usernameElement) {
        const { data: author, error: authorError } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", story.author_id)
          .single();

        if (!authorError && author) {
          const authorLink = document.createElement("a");
          authorLink.className = usernameElement.className;
          authorLink.href = `/profile/${story.author_id}`;
          authorLink.textContent = author.username;

          usernameElement.replaceWith(authorLink);
        }
      }

      // Displays the featured story's chart using its saved data.
      if (chartElement && !cancelled) {
        chartRoot = createRoot(chartElement);

        chartRoot.render(
          <StoryChart
            chartConfig={chartBlock.content}
            rows={rows}
          />
        );
      }

      console.log("Featured story chart loaded successfully!");
    }

    loadFeaturedStory();

    // Removes event listeners and the chart when leaving the homepage.
    return () => {
      cancelled = true;

      if (featuredPost && openFeaturedStory) {
        featuredPost.removeEventListener("click", openFeaturedStory);
      }

      if (featuredLikeButton && handleFeaturedLike) {
        featuredLikeButton.removeEventListener("click", handleFeaturedLike);
      }

      chartRoot?.unmount();
    };
  }, [page]);


  // HOMEPAGE: Loads the Monthly Spending story for the second featured card.
  useEffect(() => {
    if (page !== "home") return;

    let chartRoot = null;
    let featuredPost = null;
    let openFeaturedStory = null;
    let likeButton = null;
    let handleLike = null;
    let cancelled = false;

    // Retrieves the published Monthly Spending story.
    async function loadMonthlySpendingStory() {
      const { data: stories, error: storyError } = await supabase
        .from("stories")
        .select("id, title, status, author_id, view_count")
        .eq("status", "published")
        .eq("id", "8704ae44-4e84-4b7b-82ce-369306d274ab")
        .limit(1);

      if (storyError) {
        console.error("Monthly Spending story lookup failed:", storyError.message);
        return;
      }

      if (!stories?.length || cancelled) return;

      const story = stories[0];

      // Gets the current number of likes.
      const { count: likeCount, error: likesError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (likesError) {
        console.error("Monthly Spending likes lookup failed:", likesError.message);
      }

      // Loads the story's content blocks.
      const { data: blocks, error: blocksError } = await supabase
        .from("story_blocks")
        .select("id, story_id, position, block_type, content")
        .eq("story_id", story.id)
        .order("position");

      if (blocksError) {
        console.error("Monthly Spending blocks lookup failed:", blocksError.message);
        return;
      }

      const chartBlock = blocks?.find(
        (block) => block.block_type === "chart"
      );

      if (!chartBlock) {
        console.error("No chart block found for Monthly Spending.");
        return;
      }

      // Loads the dataset connected to the story.
      const { data: datasets, error: datasetsError } = await supabase
        .from("story_datasets")
        .select("id, story_id, source_filename, processed_data")
        .eq("story_id", story.id);

      if (datasetsError) {
        console.error("Monthly Spending dataset lookup failed:", datasetsError.message);
        return;
      }

      const rows = datasets?.[0]?.processed_data?.rows;

      if (!rows?.length || cancelled) {
        console.error("No dataset rows found for Monthly Spending.");
        return;
      }

      // Finds the second featured story card.
      const chartElement = containerRef.current?.querySelector(
        "#monthly-spending-chart"
      );

      const secondPost = chartElement?.closest(".post");

      if (!secondPost) return;

      // Displays the current view and like counts.
      const viewCountElement = secondPost.querySelector(
        "#monthly-spending-view-count"
      );

      const likeCountElement = secondPost.querySelector(
        "#monthly-spending-like-count"
      );

      if (viewCountElement) {
        viewCountElement.textContent = (story.view_count ?? 0).toLocaleString();
      }

      if (likeCountElement) {
        likeCountElement.textContent = (likeCount ?? 0).toLocaleString();
      }

      // Finds the like button and heart icon.
      likeButton = secondPost.querySelector(
        "#monthly-spending-like-button"
      );

      const likeIcon = secondPost.querySelector(
        "#monthly-spending-like-icon"
      );

      if (likeButton && likeIcon) {
        if (!user) {
          // Logged-out users are sent to login when they try to like.
          likeButton.disabled = false;
          likeButton.title = "Log in to like this story";
          handleLike = (event) => {
            event.stopPropagation();
            onNavigate("/login");
          };
          likeButton.addEventListener("click", handleLike);
          likeIcon.textContent = "♡";
        } else {
          // Checks whether the current user already liked the story.
          const { data: existingLike, error: existingLikeError } =
            await supabase
              .from("story_likes")
              .select("user_id")
              .eq("story_id", story.id)
              .eq("user_id", user.id)
              .maybeSingle();

          if (existingLikeError) {
            console.error("Monthly Spending like status lookup failed:", existingLikeError.message);
          }

          if (cancelled) return;

          let isLiked = !!existingLike;

          likeIcon.textContent = isLiked ? "♥" : "♡";
          likeButton.disabled = false;
          likeButton.title = isLiked
            ? "Unlike this story"
            : "Like this story";

          // Handles liking and unliking the story.
          handleLike = async (event) => {
            event.stopPropagation();
            likeButton.disabled = true;

            if (isLiked) {
              const { error } = await supabase
                .from("story_likes")
                .delete()
                .eq("story_id", story.id)
                .eq("user_id", user.id);

              if (error) {
                console.error("Monthly Spending unlike failed:", error.message);
              } else {
                isLiked = false;
              }
            } else {
              const { error } = await supabase
                .from("story_likes")
                .insert({
                  story_id: story.id,
                  user_id: user.id,
                });

              if (error) {
                console.error("Monthly Spending like failed:", error.message);
              } else {
                isLiked = true;
              }
            }

            // Refreshes the like count after the database update.
            if (!cancelled) {
              const { count, error } = await supabase
                .from("story_likes")
                .select("*", { count: "exact", head: true })
                .eq("story_id", story.id);

              if (error) {
                console.error("Monthly Spending like count update failed:", error.message);
              } else if (likeCountElement) {
                likeCountElement.textContent = (count ?? 0).toLocaleString();
              }

              likeIcon.textContent = isLiked ? "♥" : "♡";
              likeButton.title = isLiked
                ? "Unlike this story"
                : "Like this story";

              likeButton.disabled = false;
            }
          };

          likeButton.addEventListener("click", handleLike);
        }
      }

      // Makes the card open the individual story page.
      featuredPost = secondPost;
      secondPost.style.cursor = "pointer";

      openFeaturedStory = async (event) => {
        if (event.target.closest("button, a, .username")) return;

        const { error } = await supabase.rpc(
          "increment_story_view",
          { story_uuid: story.id }
        );

        if (error) {
          console.error("Monthly Spending view count update failed:", error.message);
          return;
        }

        onNavigate(`/stories/${story.id}`);
      };

      secondPost.addEventListener("click", openFeaturedStory);

      // Replaces the placeholder title with the actual story title.
      const titleElement = secondPost.querySelector(".post-title");

      if (titleElement) {
        titleElement.textContent = story.title;
      }

      // Retrieves the author's actual username from the profiles table.
      const usernameElement = secondPost.querySelector(".username");

      if (usernameElement) {
        const { data: author, error: authorError } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", story.author_id)
          .single();

        if (cancelled) return;

        if (!authorError && author) {
          const authorLink = document.createElement("a");
          authorLink.className = usernameElement.className;
          authorLink.href = `/profile/${story.author_id}`;
          authorLink.textContent = author.username;

          usernameElement.replaceWith(authorLink);
        }
      }

      // Displays the actual chart from the published story.
      if (!cancelled) {
        chartRoot = createRoot(chartElement);

        chartRoot.render(
          <StoryChart
            chartConfig={chartBlock.content}
            rows={rows}
          />
        );
      }

      console.log("Monthly Spending chart loaded successfully!");
    }

    loadMonthlySpendingStory();

    // Removes event listeners and the chart when leaving the homepage.
    return () => {
      cancelled = true;

      if (featuredPost && openFeaturedStory) {
        featuredPost.removeEventListener("click", openFeaturedStory);
      }

      if (likeButton && handleLike) {
        likeButton.removeEventListener("click", handleLike);
      }

      chartRoot?.unmount();
    };

  }, [page, user, onNavigate]);

  // HOMEPAGE: Loads the Favorite Foods story for the third featured card.
  useEffect(() => {
    if (page !== "home") return;

    let chartRoot = null;
    let featuredPost = null;
    let openFeaturedStory = null;
    let likeButton = null;
    let handleLike = null;
    let cancelled = false;

    // Retrieves the published Favorite Foods story.
    async function loadFavoriteFoodsStory() {
      const { data: stories, error: storyError } = await supabase
        .from("stories")
        .select("id, title, status, author_id, view_count")
        .eq("status", "published")
        .eq("id", "b984f258-f832-469b-99e9-64d949e57136")
        .limit(1);

      if (cancelled) return;

      if (storyError || !stories || stories.length === 0) {
        console.error("Could not load Favorite Foods story:", storyError);
        return;
      }

      const story = stories[0];

      // Retrieves the total number of likes.
      const { count: likeCount, error: likeCountError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (cancelled) return;

      if (likeCountError) {
        console.error("Could not load Favorite Foods likes:", likeCountError);
      }

      // Retrieves the chart block for the story.
      const { data: blocks, error: blocksError } = await supabase
        .from("story_blocks")
        .select("*")
        .eq("story_id", story.id)
        .eq("block_type", "chart")
        .order("position", { ascending: true });

      if (cancelled) return;

      if (blocksError || !blocks || blocks.length === 0) {
        console.error("No chart block found for Favorite Foods:", blocksError);
        return;
      }

      const chartBlock = blocks[0];

      // Retrieves the dataset connected to the story.
      const { data: datasets, error: datasetError } = await supabase
        .from("story_datasets")
        .select("processed_data")
        .eq("story_id", story.id)
        .limit(1);

      if (cancelled) return;

      if (datasetError || !datasets || datasets.length === 0) {
        console.error("Could not load Favorite Foods dataset:", datasetError);
        return;
      }

      const rows = datasets[0].processed_data?.rows;

      if (!rows || rows.length === 0) {
        console.error("No dataset rows found for Favorite Foods.");
        return;
      }

      // Finds the third featured story card.
      featuredPost = containerRef.current?.querySelector(
        "#favorite-foods-chart"
      )?.closest(".post");

      if (!featuredPost) {
        console.error("Favorite Foods featured card was not found.");
        return;
      }

// Updates the story title and author username.
const titleElement = featuredPost.querySelector(".post-title");
const usernameElement = featuredPost.querySelector(".username");

if (titleElement) {
  const storyLink = document.createElement("a");
  storyLink.href = `/stories/${story.id}`;
  storyLink.textContent = story.title;
  storyLink.className = "post-title";

  titleElement.replaceWith(storyLink);
}

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", story.author_id)
        .single();

      if (cancelled) return;

      if (profileError) {
        console.error("Could not load Favorite Foods author:", profileError);
      }

if (usernameElement && profile?.username) {
  const authorLink = document.createElement("a");
  authorLink.className = usernameElement.className;
  authorLink.href = `/profile/${story.author_id}`;
  authorLink.textContent = profile.username;

  usernameElement.replaceWith(authorLink);
}

      // Displays the current view and like counts.
      const viewCountElement = featuredPost.querySelector(
        "#favorite-foods-view-count"
      );
      const likeCountElement = featuredPost.querySelector(
        "#favorite-foods-like-count"
      );

      if (viewCountElement) {
        viewCountElement.textContent = story.view_count ?? 0;
      }

      if (likeCountElement) {
        likeCountElement.textContent = likeCount ?? 0;
      }

      // Checks whether the current user has liked this story.
      likeButton = featuredPost.querySelector(
        "#favorite-foods-like-button"
      );

      const likeIcon = featuredPost.querySelector(
        "#favorite-foods-like-icon"
      );

      if (user && likeButton) {
        const { data: existingLike, error: existingLikeError } =
          await supabase
            .from("story_likes")
            .select("story_id")
            .eq("story_id", story.id)
            .eq("user_id", user.id)
            .maybeSingle();

        if (cancelled) return;

        if (existingLikeError) {
          console.error("Could not check Favorite Foods like:", existingLikeError);
        }

        if (likeIcon) {
          likeIcon.textContent = existingLike ? "♥" : "♡";
        }
      }

      // Handles liking and unliking the story.
      if (likeButton && user) {
        handleLike = async (event) => {
          event.stopPropagation();

const { data: existingLike, error: existingLikeError } =
  await supabase
    .from("story_likes")
    .select("story_id")
    .eq("story_id", story.id)
    .eq("user_id", user.id)
    .maybeSingle();

          if (existingLikeError) {
            console.error("Could not check Favorite Foods like:", existingLikeError);
            return;
          }

          if (existingLike) {
const { error } = await supabase
  .from("story_likes")
  .delete()
  .eq("story_id", story.id)
  .eq("user_id", user.id);

            if (error) {
              console.error("Could not unlike Favorite Foods:", error);
              return;
            }

            if (likeIcon) likeIcon.textContent = "♡";
            if (likeCountElement) {
              likeCountElement.textContent = Math.max(
                0,
                Number(likeCountElement.textContent) - 1
              );
            }
          } else {
            const { error } = await supabase
              .from("story_likes")
              .insert({
                story_id: story.id,
                user_id: user.id,
              });

            if (error) {
              console.error("Could not like Favorite Foods:", error);
              return;
            }

            if (likeIcon) likeIcon.textContent = "♥";
            if (likeCountElement) {
              likeCountElement.textContent =
                Number(likeCountElement.textContent) + 1;
            }
          }
        };

        likeButton.addEventListener("click", handleLike);
      }

// Opens the story when the featured card is clicked.
openFeaturedStory = async (event) => {
  if (event.target.closest("button, a, .username")) return;

  const { error } = await supabase.rpc(
    "increment_story_view",
    { story_uuid: story.id }
  );

  if (error) {
    console.error("Favorite Foods view count update failed:", error.message);
    return;
  }

  onNavigate(`/stories/${story.id}`);
};

      featuredPost.addEventListener("click", openFeaturedStory);

      // Renders the Favorite Foods chart.
      const chartContainer = featuredPost.querySelector(
        "#favorite-foods-chart"
      );

      if (chartContainer) {
        chartRoot = createRoot(chartContainer);
        chartRoot.render(
          <StoryChart
            chartConfig={chartBlock.content}
            rows={rows}
          />
        );
      }
    }

    loadFavoriteFoodsStory();

    // Removes event listeners and chart when the effect is cleaned up.
    return () => {
      cancelled = true;

      if (likeButton && handleLike) {
        likeButton.removeEventListener("click", handleLike);
      }

      if (featuredPost && openFeaturedStory) {
        featuredPost.removeEventListener("click", openFeaturedStory);
      }

      chartRoot?.unmount();
    };
  }, [page, user, onNavigate]);

  // HOMEPAGE: Loads Jeff Bezos's story for the fourth featured card.
  useEffect(() => {
    if (page !== "home") return;

    let chartRoot = null;
    let featuredPost = null;
    let openFeaturedStory = null;
    let likeButton = null;
    let handleLike = null;
    let cancelled = false;

    async function loadJeffStory() {
      const { data: stories, error: storyError } = await supabase
        .from("stories")
        .select("id, title, status, author_id, view_count")
        .eq("status", "published")
        .eq("id", "aed17cb4-fb65-448d-907d-c847bc3ae29f")
        .limit(1);

      if (cancelled) return;

      if (storyError || !stories?.length) {
        console.error("Could not load Jeff's story:", storyError);
        return;
      }

      const story = stories[0];

      // Gets the current number of likes.
      const { count: likeCount, error: likeCountError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (cancelled) return;

      if (likeCountError) {
        console.error("Could not load Jeff's story likes:", likeCountError);
      }

      // Loads the story's chart block.
      const { data: blocks, error: blocksError } = await supabase
        .from("story_blocks")
        .select("id, story_id, position, block_type, content")
        .eq("story_id", story.id)
        .eq("block_type", "chart")
        .order("position", { ascending: true });

      if (cancelled) return;

      if (blocksError || !blocks?.length) {
        console.error("Could not load Jeff's chart block:", blocksError);
        return;
      }

      const chartBlock = blocks[0];

      // Loads the dataset connected to Jeff's story.
      const { data: datasets, error: datasetError } = await supabase
        .from("story_datasets")
        .select("processed_data")
        .eq("story_id", story.id)
        .limit(1);

      if (cancelled) return;

      if (datasetError || !datasets?.length) {
        console.error("Could not load Jeff's dataset:", datasetError);
        return;
      }

      const rows = datasets[0].processed_data?.rows;

      if (!rows?.length) {
        console.error("No dataset rows found for Jeff's story.");
        return;
      }

      // Finds Jeff's fourth featured card.
      featuredPost = containerRef.current
        ?.querySelector("#jeff-bezos-chart")
        ?.closest(".post");

      if (!featuredPost) {
        console.error("Jeff's featured card was not found.");
        return;
      }

      // Updates the story title.
      const titleElement = featuredPost.querySelector(".post-title");

      if (titleElement) {
        const storyLink = document.createElement("a");
        storyLink.href = `/stories/${story.id}`;
        storyLink.textContent = story.title;
        storyLink.className = "post-title";
        titleElement.replaceWith(storyLink);
      }

      // Loads Jeff's username from the profiles table.
      const usernameElement = featuredPost.querySelector(".username");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", story.author_id)
        .single();

      if (cancelled) return;

      if (profileError) {
        console.error("Could not load Jeff's profile:", profileError);
      }

      if (usernameElement && profile?.username) {
        const authorLink = document.createElement("a");
        authorLink.className = usernameElement.className;
        authorLink.href = `/profile/${story.author_id}`;
        authorLink.textContent = profile.username;
        usernameElement.replaceWith(authorLink);
      }

      // Displays the current view and like counts.
      const viewCountElement = featuredPost.querySelector(
        "#jeff-bezos-view-count"
      );
      const likeCountElement = featuredPost.querySelector(
        "#jeff-bezos-like-count"
      );

      if (viewCountElement) {
        viewCountElement.textContent = (story.view_count ?? 0).toLocaleString();
      }

      if (likeCountElement) {
        likeCountElement.textContent = (likeCount ?? 0).toLocaleString();
      }

      // Checks whether the current user already liked the story.
      likeButton = featuredPost.querySelector("#jeff-bezos-like-button");
      const likeIcon = featuredPost.querySelector("#jeff-bezos-like-icon");

      if (likeButton && likeIcon) {
        if (!user) {
          likeButton.disabled = false;
          likeButton.title = "Log in to like this story";
          handleLike = (event) => {
            event.stopPropagation();
            onNavigate("/login");
          };
          likeButton.addEventListener("click", handleLike);
          likeIcon.textContent = "♡";
        } else {
          const { data: existingLike, error: existingLikeError } =
            await supabase
              .from("story_likes")
              .select("story_id")
              .eq("story_id", story.id)
              .eq("user_id", user.id)
              .maybeSingle();

          if (cancelled) return;

          if (existingLikeError) {
            console.error("Could not check Jeff's like status:", existingLikeError);
          }

          let isLiked = !!existingLike;

          likeIcon.textContent = isLiked ? "♥" : "♡";
          likeButton.disabled = false;
          likeButton.title = isLiked ? "Unlike this story" : "Like this story";

          // Handles liking and unliking Jeff's story.
          handleLike = async (event) => {
            event.stopPropagation();
            likeButton.disabled = true;

            if (isLiked) {
              const { error } = await supabase
                .from("story_likes")
                .delete()
                .eq("story_id", story.id)
                .eq("user_id", user.id);

              if (error) {
                console.error("Could not unlike Jeff's story:", error);
              } else {
                isLiked = false;
              }
            } else {
              const { error } = await supabase
                .from("story_likes")
                .insert({
                  story_id: story.id,
                  user_id: user.id,
                });

              if (error) {
                console.error("Could not like Jeff's story:", error);
              } else {
                isLiked = true;
              }
            }

            if (!cancelled) {
              const { count, error } = await supabase
                .from("story_likes")
                .select("*", { count: "exact", head: true })
                .eq("story_id", story.id);

              if (error) {
                console.error("Could not refresh Jeff's like count:", error);
              } else if (likeCountElement) {
                likeCountElement.textContent = (count ?? 0).toLocaleString();
              }

              likeIcon.textContent = isLiked ? "♥" : "♡";
              likeButton.title = isLiked ? "Unlike this story" : "Like this story";
              likeButton.disabled = false;
            }
          };

          likeButton.addEventListener("click", handleLike);
        }
      }

      // Opens Jeff's story and records a view.
      openFeaturedStory = async (event) => {
        if (event.target.closest("button, a, .username")) return;

        const { error } = await supabase.rpc(
          "increment_story_view",
          { story_uuid: story.id }
        );

        if (error) {
          console.error("Jeff's view count update failed:", error);
          return;
        }

        onNavigate(`/stories/${story.id}`);
      };

      featuredPost.style.cursor = "pointer";
      featuredPost.addEventListener("click", openFeaturedStory);

      // Displays Jeff's chart.
      const chartContainer = featuredPost.querySelector("#jeff-bezos-chart");

      if (chartContainer) {
        chartRoot = createRoot(chartContainer);
        chartRoot.render(
          <StoryChart
            chartConfig={chartBlock.content}
            rows={rows}
          />
        );
      }

      console.log("Jeff's featured story loaded successfully!");
    }

    loadJeffStory();

    return () => {
      cancelled = true;

      if (likeButton && handleLike) {
        likeButton.removeEventListener("click", handleLike);
      }

      if (featuredPost && openFeaturedStory) {
        featuredPost.removeEventListener("click", openFeaturedStory);
      }

      chartRoot?.unmount();
    };
  }, [page, user, onNavigate]);

    // HOMEPAGE: Loads Best Movies Ever for the fifth featured card.
  useEffect(() => {
    if (page !== "home") return;

    let chartRoot = null;
    let featuredPost = null;
    let openFeaturedStory = null;
    let likeButton = null;
    let handleLike = null;
    let cancelled = false;

    async function loadBestMoviesStory() {
      const { data: stories, error: storyError } = await supabase
        .from("stories")
        .select("id, title, status, author_id, view_count")
        .eq("status", "published")
        .eq("id", "b9939b35-386a-4e35-918a-eae11da6c957")
        .limit(1);

      if (cancelled) return;

      if (storyError || !stories?.length) {
        console.error("Could not load Best Movies story:", storyError);
        return;
      }

      const story = stories[0];

      // Gets the current number of likes.
      const { count: likeCount, error: likeCountError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (cancelled) return;

      if (likeCountError) {
        console.error("Could not load Best Movies likes:", likeCountError);
      }

      // Loads the story's scrollytelling block.
      const { data: blocks, error: blocksError } = await supabase
        .from("story_blocks")
        .select("id, story_id, position, block_type, content")
        .eq("story_id", story.id)
        .eq("block_type", "scrollytelling")
        .order("position", { ascending: true });

      if (cancelled) return;

      if (blocksError || !blocks?.length) {
        console.error("Could not load Best Movies block:", blocksError);
        return;
      }

      const chartBlock = blocks[0];

      // Loads the dataset connected to Best Movies Ever.
      const { data: datasets, error: datasetError } = await supabase
        .from("story_datasets")
        .select("processed_data")
        .eq("story_id", story.id)
        .limit(1);

      if (cancelled) return;

      if (datasetError || !datasets?.length) {
        console.error("Could not load Best Movies dataset:", datasetError);
        return;
      }

      const rows = datasets[0].processed_data?.rows;

      if (!rows?.length) {
        console.error("No dataset rows found for Best Movies.");
        return;
      }

      // Finds the fifth featured card.
      featuredPost = containerRef.current
        ?.querySelector("#best-movies-chart")
        ?.closest(".post");

      if (!featuredPost) {
        console.error("Best Movies featured card was not found.");
        return;
      }

      // Updates the story title.
      const titleElement = featuredPost.querySelector(".post-title");

      if (titleElement) {
        const storyLink = document.createElement("a");
        storyLink.href = `/stories/${story.id}`;
        storyLink.textContent = story.title;
        storyLink.className = "post-title";
        titleElement.replaceWith(storyLink);
      }

      // Loads the author's username from the profiles table.
      const usernameElement = featuredPost.querySelector(".username");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", story.author_id)
        .single();

      if (cancelled) return;

      if (profileError) {
        console.error("Could not load Best Movies profile:", profileError);
      }

      if (usernameElement && profile?.username) {
        const authorLink = document.createElement("a");
        authorLink.className = usernameElement.className;
        authorLink.href = `/profile/${story.author_id}`;
        authorLink.textContent = profile.username;
        usernameElement.replaceWith(authorLink);
      }

      // Displays the current view and like counts.
      const viewCountElement = featuredPost.querySelector(
        "#best-movies-view-count"
      );
      const likeCountElement = featuredPost.querySelector(
        "#best-movies-like-count"
      );

      if (viewCountElement) {
        viewCountElement.textContent = (story.view_count ?? 0).toLocaleString();
      }

      if (likeCountElement) {
        likeCountElement.textContent = (likeCount ?? 0).toLocaleString();
      }

      // Checks whether the current user already liked the story.
      likeButton = featuredPost.querySelector("#best-movies-like-button");
      const likeIcon = featuredPost.querySelector("#best-movies-like-icon");

      if (likeButton && likeIcon) {
        if (!user) {
          likeButton.disabled = false;
          likeButton.title = "Log in to like this story";
          handleLike = (event) => {
            event.stopPropagation();
            onNavigate("/login");
          };
          likeButton.addEventListener("click", handleLike);
          likeIcon.textContent = "♡";
        } else {
          const { data: existingLike, error: existingLikeError } =
            await supabase
              .from("story_likes")
              .select("story_id")
              .eq("story_id", story.id)
              .eq("user_id", user.id)
              .maybeSingle();

          if (cancelled) return;

          if (existingLikeError) {
            console.error(
              "Could not check Best Movies like status:",
              existingLikeError
            );
          }

          let isLiked = !!existingLike;

          likeIcon.textContent = isLiked ? "♥" : "♡";
          likeButton.disabled = false;
          likeButton.title = isLiked ? "Unlike this story" : "Like this story";

          // Handles liking and unliking Best Movies.
          handleLike = async (event) => {
            event.stopPropagation();
            likeButton.disabled = true;

            if (isLiked) {
              const { error } = await supabase
                .from("story_likes")
                .delete()
                .eq("story_id", story.id)
                .eq("user_id", user.id);

              if (error) {
                console.error("Could not unlike Best Movies story:", error);
              } else {
                isLiked = false;
              }
            } else {
              const { error } = await supabase
                .from("story_likes")
                .insert({
                  story_id: story.id,
                  user_id: user.id,
                });

              if (error) {
                console.error("Could not like Best Movies story:", error);
              } else {
                isLiked = true;
              }
            }

            if (!cancelled) {
              const { count, error } = await supabase
                .from("story_likes")
                .select("*", { count: "exact", head: true })
                .eq("story_id", story.id);

              if (error) {
                console.error("Could not refresh Best Movies like count:", error);
              } else if (likeCountElement) {
                likeCountElement.textContent = (count ?? 0).toLocaleString();
              }

              likeIcon.textContent = isLiked ? "♥" : "♡";
              likeButton.title = isLiked ? "Unlike this story" : "Like this story";
              likeButton.disabled = false;
            }
          };

          likeButton.addEventListener("click", handleLike);
        }
      }

      // Opens Best Movies Ever and records a view.
      openFeaturedStory = async (event) => {
        if (event.target.closest("button, a, .username")) return;

        const { error } = await supabase.rpc(
          "increment_story_view",
          { story_uuid: story.id }
        );

        if (error) {
          console.error("Best Movies view count update failed:", error);
          return;
        }

        onNavigate(`/stories/${story.id}`);
      };

      featuredPost.style.cursor = "pointer";
      featuredPost.addEventListener("click", openFeaturedStory);

      // Displays the movie ratings chart preview.
      const chartContainer = featuredPost.querySelector("#best-movies-chart");

      if (chartContainer) {
        chartRoot = createRoot(chartContainer);
        chartRoot.render(
          <StoryChart
            chartConfig={chartBlock.content}
            rows={rows}
            preview={true}
          />
        );
      }

      console.log("Best Movies featured story loaded successfully!");
    }

    loadBestMoviesStory();

    return () => {
      cancelled = true;

      if (likeButton && handleLike) {
        likeButton.removeEventListener("click", handleLike);
      }

      if (featuredPost && openFeaturedStory) {
        featuredPost.removeEventListener("click", openFeaturedStory);
      }

      chartRoot?.unmount();
    };
  }, [page, user, onNavigate]);

  // HOMEPAGE: Loads The Hulk Workout for the sixth featured card.
  useEffect(() => {
    if (page !== "home") return;

    let chartRoot = null;
    let featuredPost = null;
    let openFeaturedStory = null;
    let likeButton = null;
    let handleLike = null;
    let cancelled = false;

    async function loadHulkWorkoutStory() {
      const { data: stories, error: storyError } = await supabase
        .from("stories")
        .select("id, title, status, author_id, view_count")
        .eq("status", "published")
        .eq("id", "78d07050-53b8-4316-8184-ce90d38bf78f")
        .limit(1);

      if (cancelled) return;

      if (storyError || !stories?.length) {
        console.error("Could not load Hulk Workout story:", storyError);
        return;
      }

      const story = stories[0];

      // Gets the current number of likes.
      const { count: likeCount, error: likeCountError } = await supabase
        .from("story_likes")
        .select("*", { count: "exact", head: true })
        .eq("story_id", story.id);

      if (cancelled) return;

      if (likeCountError) {
        console.error("Could not load Hulk Workout likes:", likeCountError);
      }

      // Loads the story's scrollytelling block.
      const { data: blocks, error: blocksError } = await supabase
        .from("story_blocks")
        .select("id, story_id, position, block_type, content")
        .eq("story_id", story.id)
        .eq("block_type", "scrollytelling")
        .order("position", { ascending: true });

      if (cancelled) return;

      if (blocksError || !blocks?.length) {
        console.error("Could not load Hulk Workout block:", blocksError);
        return;
      }

      const chartBlock = blocks[0];

      // Loads the workout dataset.
      const { data: datasets, error: datasetError } = await supabase
        .from("story_datasets")
        .select("processed_data")
        .eq("story_id", story.id)
        .limit(1);

      if (cancelled) return;

      if (datasetError || !datasets?.length) {
        console.error("Could not load Hulk Workout dataset:", datasetError);
        return;
      }

      const rows = datasets[0].processed_data?.rows;

      if (!rows?.length) {
        console.error("No workout dataset rows found.");
        return;
      }

      // Finds the sixth featured card.
      featuredPost = containerRef.current
        ?.querySelector("#hulk-workout-chart")
        ?.closest(".post");

      if (!featuredPost) {
        console.error("Hulk Workout featured card was not found.");
        return;
      }

      // Updates the story title.
      const titleElement = featuredPost.querySelector(".post-title");

      if (titleElement) {
        const storyLink = document.createElement("a");
        storyLink.href = `/stories/${story.id}`;
        storyLink.textContent = story.title;
        storyLink.className = "post-title";
        titleElement.replaceWith(storyLink);
      }

      // Loads the author's username.
      const usernameElement = featuredPost.querySelector(".username");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", story.author_id)
        .single();

      if (cancelled) return;

      if (profileError) {
        console.error("Could not load Hulk Workout profile:", profileError);
      }

      if (usernameElement && profile?.username) {
        const authorLink = document.createElement("a");
        authorLink.className = usernameElement.className;
        authorLink.href = `/profile/${story.author_id}`;
        authorLink.textContent = profile.username;
        usernameElement.replaceWith(authorLink);
      }

      // Displays the current view and like counts.
      const viewCountElement = featuredPost.querySelector(
        "#hulk-workout-view-count"
      );
      const likeCountElement = featuredPost.querySelector(
        "#hulk-workout-like-count"
      );

      if (viewCountElement) {
        viewCountElement.textContent = (story.view_count ?? 0).toLocaleString();
      }

      if (likeCountElement) {
        likeCountElement.textContent = (likeCount ?? 0).toLocaleString();
      }

      // Checks whether the current user already liked the story.
      likeButton = featuredPost.querySelector("#hulk-workout-like-button");
      const likeIcon = featuredPost.querySelector("#hulk-workout-like-icon");

      if (likeButton && likeIcon) {
        if (!user) {
          likeButton.disabled = false;
          likeButton.title = "Log in to like this story";
          handleLike = (event) => {
            event.stopPropagation();
            onNavigate("/login");
          };
          likeButton.addEventListener("click", handleLike);
          likeIcon.textContent = "♡";
        } else {
          const { data: existingLike, error: existingLikeError } =
            await supabase
              .from("story_likes")
              .select("story_id")
              .eq("story_id", story.id)
              .eq("user_id", user.id)
              .maybeSingle();

          if (cancelled) return;

          if (existingLikeError) {
            console.error(
              "Could not check Hulk Workout like status:",
              existingLikeError
            );
          }

          let isLiked = !!existingLike;

          likeIcon.textContent = isLiked ? "♥" : "♡";
          likeButton.disabled = false;
          likeButton.title = isLiked ? "Unlike this story" : "Like this story";

          // Handles liking and unliking The Hulk Workout.
          handleLike = async (event) => {
            event.stopPropagation();
            likeButton.disabled = true;

            if (isLiked) {
              const { error } = await supabase
                .from("story_likes")
                .delete()
                .eq("story_id", story.id)
                .eq("user_id", user.id);

              if (error) {
                console.error("Could not unlike Hulk Workout:", error);
              } else {
                isLiked = false;
              }
            } else {
              const { error } = await supabase
                .from("story_likes")
                .insert({
                  story_id: story.id,
                  user_id: user.id,
                });

              if (error) {
                console.error("Could not like Hulk Workout:", error);
              } else {
                isLiked = true;
              }
            }

            if (!cancelled) {
              const { count, error } = await supabase
                .from("story_likes")
                .select("*", { count: "exact", head: true })
                .eq("story_id", story.id);

              if (error) {
                console.error("Could not refresh Hulk Workout likes:", error);
              } else if (likeCountElement) {
                likeCountElement.textContent = (count ?? 0).toLocaleString();
              }

              likeIcon.textContent = isLiked ? "♥" : "♡";
              likeButton.title = isLiked ? "Unlike this story" : "Like this story";
              likeButton.disabled = false;
            }
          };

          likeButton.addEventListener("click", handleLike);
        }
      }

      // Opens The Hulk Workout and records a view.
      openFeaturedStory = async (event) => {
        if (event.target.closest("button, a, .username")) return;

        const { error } = await supabase.rpc(
          "increment_story_view",
          { story_uuid: story.id }
        );

        if (error) {
          console.error("Hulk Workout view count update failed:", error);
          return;
        }

        onNavigate(`/stories/${story.id}`);
      };

      featuredPost.style.cursor = "pointer";
      featuredPost.addEventListener("click", openFeaturedStory);

      // Displays the workout chart preview.
      const chartContainer = featuredPost.querySelector("#hulk-workout-chart");

      if (chartContainer) {
        chartRoot = createRoot(chartContainer);
        chartRoot.render(
          <StoryChart
            chartConfig={chartBlock.content}
            rows={rows}
            preview={true}
          />
        );
      }

      console.log("Hulk Workout featured story loaded successfully!");
    }

    loadHulkWorkoutStory();

    return () => {
      cancelled = true;

      if (likeButton && handleLike) {
        likeButton.removeEventListener("click", handleLike);
      }

      if (featuredPost && openFeaturedStory) {
        featuredPost.removeEventListener("click", openFeaturedStory);
      }

      chartRoot?.unmount();
    };
  }, [page, user, onNavigate]);

  // PROFILE: Loads the selected user's profile information.

  // Shows the edit button only when the logged-in user owns that profile.
  useEffect(() => {
    if (page !== "profile") return;

    let cancelled = false;

    async function loadProfile() {
      const targetProfileId = profileId ?? user?.id;

      if (!targetProfileId) return;

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", targetProfileId)
        .single();

      if (cancelled) return;

      if (error) {
        console.error("Profile lookup failed:", error.message);
      }

      const container = containerRef.current;
      if (!container) return;

      const usernameElement = container.querySelector(".profile-username");
      const editButton = container.querySelector(".profile-info button");

      // Use the database username, or fall back to the logged-in account's signup username
      const isOwnProfile = user && user.id === targetProfileId;
      const username =
        profile?.username ??
        (isOwnProfile ? user.user_metadata?.username : null) ??
        "Unknown user";

      if (usernameElement) {
        usernameElement.textContent = username;
      }

      if (editButton) {
        editButton.hidden = !user || user.id !== targetProfileId;
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [page, profileId, user]);

  // Adds a CSS class when viewing a profile page and removes it when leaving.
  useEffect(() => {
    document.body.classList.toggle("profile-page", page === "profile");

    return () => document.body.classList.remove("profile-page");
  }, [page]);

  // GENERAL PAGE INTERACTIONS:
  // Handles search history, recently viewed stories, sign-out, uploads, and filters.
  useEffect(() => {
    const container = containerRef.current;

    if (!container) return undefined;

    const cleanups = [];

    // Profile Picture Dropdown
    const owlSelection = container.querySelector("#owl-selection");
    const profilePic = container.querySelector("#profilePic");

    // Available owl images
    const owlImages = {
      owl1: icon7392195,
      owl2: icon7417114,
      owl3: icon7562088,
      owl4: icon7834524,
      owl5: owlMark,
    };

    // Updates the profile picture when a different owl is selected.
    const handleOwlChange = (event) => {
      const selectedOwl = event.target.value;

      if (owlImages[selectedOwl] && profilePic) {
        profilePic.src = owlImages[selectedOwl];
      }
    };

    // Listens for changes to the owl dropdown.
    owlSelection?.addEventListener("change", handleOwlChange);

    // Removes the listener when the component is cleaned up.
    cleanups.push(() => {
      owlSelection?.removeEventListener("change", handleOwlChange);
    });

    // Save profile settings (picture, role, bio) in localStorage
    const roleSelect = container.querySelector("#custom-role");
    const bioInput = container.querySelector("#bio");
    const profileKey = `dataowls-profile-${user?.id ?? "guest"}`;

    const loadSaved = () => {
      try {
        return JSON.parse(localStorage.getItem(profileKey)) ?? {};
      } catch {
        return {};
      }
    };

    const saveField = (field, value) => {
      localStorage.setItem(profileKey, JSON.stringify({ ...loadSaved(), [field]: value }));
    };

    // Restore saved values when the page loads
    const saved = loadSaved();

    if (saved.owl && owlSelection && owlImages[saved.owl]) {
      owlSelection.value = saved.owl;
      if (profilePic) profilePic.src = owlImages[saved.owl];
    }
    if (saved.role && roleSelect) roleSelect.value = saved.role;
    if (saved.bio && bioInput) bioInput.value = saved.bio;

    // Save whenever something changes
    const saveOwl = (event) => saveField("owl", event.target.value);
    const saveRole = (event) => saveField("role", event.target.value);
    const saveBio = (event) => saveField("bio", event.target.value);

    owlSelection?.addEventListener("change", saveOwl);
    roleSelect?.addEventListener("change", saveRole);
    bioInput?.addEventListener("input", saveBio);

    cleanups.push(() => {
      owlSelection?.removeEventListener("change", saveOwl);
      roleSelect?.removeEventListener("change", saveRole);
      bioInput?.removeEventListener("input", saveBio);
    });

    const search = container.querySelector(".search-combobox");
    const input = container.querySelector(".search-input");

    // Displays saved search history and recently viewed stories.
    applyRecentlyViewed(container);
    applySearchHistory(container);

    // Handles the search bar and its dropdown.
    if (search && input) {
      // Saves the search and navigates to the search results page.
      const goSearch = (query) => {
        const q = query.trim();

        if (q) {
          const next = [
            q,
            ...readList(recentSearchesKey).filter((item) => item !== q)
          ].slice(0, 5);

          localStorage.setItem(recentSearchesKey, JSON.stringify(next));
          onNavigate(`/search?q=${encodeURIComponent(q)}`);
        }
      };

      // Opens and closes the search dropdown.
      const open = () => search.classList.add("open");
      const close = () => search.classList.remove("open");

      // Runs a search when the user selects a suggested or recent query.
      const choose = (event) =>
        goSearch(event.currentTarget.querySelector(".query-text")?.textContent ?? "");

      // Handles Enter and Escape while using the search bar.
      const submit = (event) => {
        if (event.key === "Enter") goSearch(input.value);
        if (event.key === "Escape") {
          close();
          input.blur();
        }
      };

      // Closes the dropdown when focus leaves the search box.
      const onFocusOut = (event) => {
        if (!search.contains(event.relatedTarget)) close();
      };

      // Keeps the search input focused when clicking dropdown content.
      const keepFocus = (event) => {
        if (!event.target.closest("a, button")) event.preventDefault();
      };

      const dropdown = search.querySelector(".search-dropdown");

      // Clears recent searches when the user clicks Clear All.
      const clear = () => {
        clearRecent(container);
        input.focus();
        localStorage.setItem(CLEARED_KEY, "1");
      };

      const clearBtn = container.querySelector(".clear-btn");

      // Adds the search event listeners.
      input.addEventListener("focus", open);
      input.addEventListener("keydown", submit);
      search.addEventListener("focusout", onFocusOut);
      dropdown?.addEventListener("mousedown", keepFocus);

      container.querySelectorAll(".query-item").forEach((item) =>
        item.addEventListener("click", choose)
      );

      clearBtn?.addEventListener("click", clear);

      // Keeps the recent-search section cleared after a page change.
      if (localStorage.getItem(CLEARED_KEY)) clearRecent(container);

      // Removes search event listeners when the page changes.
      cleanups.push(() => {
        input.removeEventListener("focus", open);
        input.removeEventListener("keydown", submit);
        search.removeEventListener("focusout", onFocusOut);
        dropdown?.removeEventListener("mousedown", keepFocus);

        container.querySelectorAll(".query-item").forEach((item) =>
          item.removeEventListener("click", choose)
        );

        clearBtn?.removeEventListener("click", clear);
      });
    }

    // Saves a story to the recently viewed list when its card is clicked.
    const recordViewed = (event) => {
      const item = event.target.closest(".post, .story-card");
      if (!item) return;

      const title = item
        .querySelector(".post-title, .story-card__title")
        ?.textContent.trim();

      if (!title) return;

      const username =
        item.querySelector(".username, .creator")?.textContent.trim() ?? "DataOwls";

      const next = [
        { title, user: username },
        ...readList(recentlyViewedKey).filter((entry) => entry.title !== title)
      ].slice(0, 5);

      localStorage.setItem(recentlyViewedKey, JSON.stringify(next));
      applyRecentlyViewed(container);
    };

    container.addEventListener("click", recordViewed);

    cleanups.push(() =>
      container.removeEventListener("click", recordViewed)
    );

    // Handles signing out through Supabase.
    const signout = container.querySelector(".signout-button");
    const signOut = () => supabase.auth.signOut();

    signout?.addEventListener("click", signOut);

    cleanups.push(() =>
      signout?.removeEventListener("click", signOut)
    );

    // Opens the story editor when the upload area is clicked.
    const uploadContent = container.querySelector(".upload-content");

    const openStoryEditor = (event) => {
      event.preventDefault();
      onNavigate("/stories/new");
    };

    uploadContent?.addEventListener("click", openStoryEditor);

    cleanups.push(() =>
      uploadContent?.removeEventListener("click", openStoryEditor)
    );

    // DISCOVER: Filters story cards based on the selected topic.
    if (page === "discover") {
      const topics = [...container.querySelectorAll(".topic-list li")];
      // sample cards match on their text; real stories carry data-topics from story_topics
      const matches = (card, topic) => card.dataset.topics !== undefined ? card.dataset.topics.split(",").includes(topic) : card.textContent.toLowerCase().includes(topic);
      const filter = (event) => {
        const topic = event.currentTarget.textContent.trim().toLowerCase();
        topics.forEach((item) => item.classList.toggle("is-selected", item === event.currentTarget));
        container.querySelectorAll(".story-card").forEach((card) => { card.hidden = topic !== "all" && !matches(card, topic); });
      };
      // these are role="button" list items, so Enter and Space need wiring by hand
      const press = (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); filter(event); } };
      topics.forEach((topic) => { topic.setAttribute("role", "button"); topic.tabIndex = 0; topic.addEventListener("click", filter); topic.addEventListener("keydown", press); });
      cleanups.push(() => topics.forEach((topic) => { topic.removeEventListener("click", filter); topic.removeEventListener("keydown", press); }));

      let active = true;
      loadPublishedStories().then((stories) => {
        const grid = container.querySelector(".story-grid");
        if (active && grid) grid.prepend(...stories.map(storyCard));
      });
      cleanups.push(() => { active = false; });
    }

    // SEARCH: Displays the search query and filters results by category.
    if (page === "search") {
      const q = new URLSearchParams(window.location.search).get("q") ?? "";

      if (input) input.value = q;

      container.querySelectorAll("[data-query]").forEach((el) => {
        el.textContent = q || "everything";
      });

      const tabs = [...container.querySelectorAll(".results-tab")];
      const resultsList = container.querySelector(".results-list");
      let cards = [...container.querySelectorAll(".result-card")];
      const query = q.trim().toLowerCase();
      let cancelled = false;
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "search-empty-state";
      emptyMessage.textContent = `No results found for “${q}”.`;
      emptyMessage.hidden = true;
      container.querySelector(".results-list")?.after(emptyMessage);

      const updateResults = (type) => {
        let visibleCount = 0;

        cards.forEach((card) => {
          const matchesType = type === "all" || card.dataset.type === type;
          const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
          card.hidden = !matchesType || !matchesQuery;
          if (!card.hidden) visibleCount += 1;
        });

        emptyMessage.hidden = visibleCount !== 0;
      };

      // Search real published stories and profiles when a query is present.
      async function loadSearchResults() {
        if (!query || !resultsList) return;

        const [{ data: profiles, error: profilesError }, { data: stories, error: storiesError }] =
          await Promise.all([
            supabase.from("profiles").select("id, username").limit(100),
            supabase
              .from("stories")
              .select("id, title, description, author_id, view_count")
              .eq("status", "published")
              .limit(100),
          ]);

        if (cancelled) return;

        if (profilesError) console.error("Profile search failed:", profilesError.message);
        if (storiesError) console.error("Story search failed:", storiesError.message);

        const matchingProfiles = (profiles ?? []).filter((profile) =>
          profile.username?.toLowerCase().includes(query)
        );
        const matchingStories = (stories ?? []).filter((story) =>
          `${story.title ?? ""} ${story.description ?? ""}`.toLowerCase().includes(query)
        );
        const usernames = new Map((profiles ?? []).map((profile) => [profile.id, profile.username]));

        resultsList.replaceChildren();

        matchingProfiles.forEach((profile) => {
          const card = document.createElement("li");
          card.className = "result-card";
          card.dataset.type = "people";

          const avatar = document.createElement("img");
          avatar.className = "result-avatar";
          avatar.src = logoImage;
          avatar.alt = "";

          const body = document.createElement("div");
          body.className = "result-body";
          const link = document.createElement("a");
          link.className = "result-title";
          link.href = `/profile/${profile.id}`;
          link.textContent = profile.username;
          const meta = document.createElement("span");
          meta.className = "result-meta";
          meta.textContent = "Person";
          body.append(link, meta);
          card.append(avatar, body);
          resultsList.append(card);
        });

        matchingStories.forEach((story) => {
          const card = document.createElement("li");
          card.className = "result-card";
          card.dataset.type = "posts";

          const thumb = document.createElement("div");
          thumb.className = "result-thumb";
          thumb.setAttribute("aria-hidden", "true");
          thumb.textContent = "STORY";

          const body = document.createElement("div");
          body.className = "result-body";
          const link = document.createElement("a");
          link.className = "result-title";
          link.href = `/stories/${story.id}`;
          link.textContent = story.title;
          const meta = document.createElement("span");
          meta.className = "result-meta";
          meta.textContent = `Post · @${usernames.get(story.author_id) ?? "DataOwls"} · ${(story.view_count ?? 0).toLocaleString()} views`;
          body.append(link, meta);
          card.append(thumb, body);
          resultsList.append(card);
        });

        cards = [...resultsList.querySelectorAll(".result-card")];
        updateResults("all");
      }

      // Shows only the results matching the selected category.
      const pick = (event) => {
        const type = event.currentTarget.dataset.type;

        tabs.forEach((tab) =>
          tab.setAttribute("aria-selected", tab === event.currentTarget)
        );

        updateResults(type);
      };

      tabs.forEach((tab) => tab.addEventListener("click", pick));
      updateResults("all");
      loadSearchResults();

      cleanups.push(() =>
        tabs.forEach((tab) => tab.removeEventListener("click", pick))
      );

      cleanups.push(() => emptyMessage.remove());
      cleanups.push(() => {
        cancelled = true;
      });
    }

    // Removes all event listeners when the page changes or the component unmounts.
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [page, markup]);

  // Handles navigation for links inside the HTML templates using React navigation.
  function handleClick(event) {
    const link = event.target.closest("a");
    if (!link) return;

    const href = link.getAttribute("href");

    // Only handles links that use paths within this website.
    if (!href || !href.startsWith("/")) return;

    event.preventDefault();
    onNavigate(href);
  }

  // Renders the selected HTML template inside the React application.
  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
