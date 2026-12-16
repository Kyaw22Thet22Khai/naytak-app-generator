import {
  Button,
  Collapse,
  Divider,
  EmptyState,
  Grid,
  GridItem,
  Input,
  Stack,
  Textarea,
  IconPlus,
} from "naytak-react-ui";
import {
  CharCount,
  ImageUpload,
  RemoveButton,
  TagAdder,
  TagList,
  WzField,
} from "../ui.jsx";

/** Step 2 — author and manage blog posts. */
export default function BlogPostsStep({ model, update, fieldErrors }) {
  const err = (path) => fieldErrors?.[path];

  const addPost = () =>
    update("posts", [
      ...model.posts,
      {
        title: "",
        date: "",
        excerpt: "",
        content: "",
        tags: [],
        coverUrl: "",
        coverDataUrl: "",
      },
    ]);

  const patch = (i, patchObj) =>
    update(
      "posts",
      model.posts.map((p, idx) => (idx === i ? { ...p, ...patchObj } : p)),
    );

  const removePost = (i) =>
    update(
      "posts",
      model.posts.filter((_, idx) => idx !== i),
    );

  return (
    <div className="wz-step">
      <Stack spacing={3}>
        <section>
          <h3 className="wz-heading">Posts</h3>
          {model.posts.length === 0 ? (
            <EmptyState
              icon={<IconPlus size={20} />}
              title="No posts yet"
              description="Add your first blog post to get started."
            />
          ) : (
            model.posts.map((p, i) => (
              <Collapse
                key={i}
                title={`${p.title || "Untitled post"}${p.date ? ` · ${p.date}` : ""}`}>
                <div className="collapse-body">
                  <Grid container spacing={2}>
                    <GridItem xs={12}>
                      <WzField error={err(`posts.${i}.title`)}>
                        <Input
                          label="Title"
                          value={p.title}
                          onChange={(e) => patch(i, { title: e.target.value })}
                          placeholder="Post title"
                        />
                      </WzField>
                    </GridItem>
                    <GridItem xs={12}>
                      <WzField error={err(`posts.${i}.date`)}>
                        <Input
                          label="Date"
                          type="date"
                          value={p.date}
                          onChange={(e) => patch(i, { date: e.target.value })}
                        />
                      </WzField>
                    </GridItem>
                    <GridItem xs={12}>
                      <Textarea
                        label="Excerpt"
                        rows={2}
                        value={p.excerpt}
                        onChange={(e) => patch(i, { excerpt: e.target.value })}
                        placeholder="A one or two sentence summary shown in the post list."
                      />
                      <CharCount
                        value={p.excerpt}
                        recommended={160}
                        hint="shows in the post list & previews"
                      />
                    </GridItem>
                    <GridItem xs={12}>
                      <Textarea
                        label="Content"
                        rows={8}
                        value={p.content}
                        onChange={(e) => patch(i, { content: e.target.value })}
                        placeholder="Write your post here. Blank lines become new paragraphs."
                      />
                    </GridItem>
                    <GridItem xs={12}>
                      <ImageUpload
                        label="Cover image"
                        value={p.coverDataUrl}
                        onChange={(v) => patch(i, { coverDataUrl: v })}
                        hint="Optional — used on magazine/studio templates."
                      />
                    </GridItem>
                    <GridItem xs={12}>
                      <span className="wz-label">Tags</span>
                      <TagAdder
                        tags={p.tags}
                        onChange={(tags) => patch(i, { tags })}
                        placeholder="e.g. Frontend"
                      />
                      <TagList
                        tags={p.tags}
                        onRemove={(j) =>
                          patch(i, { tags: p.tags.filter((_, k) => k !== j) })
                        }
                      />
                    </GridItem>
                  </Grid>
                  <div className="wz-row-top">
                    <RemoveButton
                      label={`Remove post ${p.title || i + 1}`}
                      onClick={() => removePost(i)}
                    />
                  </div>
                </div>
              </Collapse>
            ))
          )}
          <div className="wz-row-top" style={{ marginTop: 12 }}>
            <Button variant="secondary" onClick={addPost}>
              <IconPlus size={16} /> Add post
            </Button>
          </div>
        </section>

        <Divider />

        <p className="wz-hint">
          Tip: separate paragraphs in the content with a blank line. Tags help
          readers find posts.
        </p>
      </Stack>
    </div>
  );
}
