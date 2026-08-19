import {
  Alert,
  Button,
  Collapse,
  Divider,
  Grid,
  GridItem,
  Input,
  Select,
  Stack,
  Textarea,
  IconPlus,
} from "naytak-react-ui";
import { RemoveButton, WzField } from "../ui.jsx";
import { ICONS } from "../../data/websiteDesign.js";

const emptyCategory = () => ({
  id: "",
  name: "",
  icon: "book",
  articles: [{ title: "", excerpt: "", content: "", updated: "" }],
});

const emptyArticle = () => ({
  title: "",
  excerpt: "",
  content: "",
  updated: "",
});

function slugId(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export default function DocsContentStep({ model, update, fieldErrors }) {
  const cats = model.categories;
  const err = (path) => fieldErrors?.[path];

  const addCat = () => update("categories", [...cats, emptyCategory()]);
  const patchCat = (c, p) =>
    update(
      "categories",
      cats.map((cat, idx) => (idx === c ? { ...cat, ...p } : cat)),
    );
  const removeCat = (c) =>
    update(
      "categories",
      cats.filter((_, idx) => idx !== c),
    );

  const addArticle = (c) =>
    patchCat(c, { articles: [...cats[c].articles, emptyArticle()] });
  const patchArticle = (c, i, p) =>
    patchCat(c, {
      articles: cats[c].articles.map((a, idx) =>
        idx === i ? { ...a, ...p } : a,
      ),
    });
  const removeArticle = (c, i) =>
    patchCat(c, {
      articles: cats[c].articles.filter((_, idx) => idx !== i),
    });

  return (
    <div className="wz-step">
      <Alert color="info" title="Writing content" showIcon>
        Article body supports a little <strong>markdown</strong>: <code>#</code>{" "}
        headings, <code>-</code> lists, <code>```</code> code blocks,{" "}
        <code>**bold**</code>, <code>_italic_</code>, and{" "}
        <code>[links](https://…)</code>.
      </Alert>

      <Divider />

      <Stack spacing={3}>
        {cats.map((cat, c) => {
          const articles = cat.articles || [];
          return (
            <Collapse
              key={c}
              title={`${cat.name || `Category ${c + 1}`}${
                articles.length ? ` · ${articles.length} article(s)` : ""
              }`}
              defaultOpen={c === 0}>
              <div className="collapse-body">
                <Grid container spacing={2}>
                  <GridItem xs={12}>
                    <WzField error={err(`categories.${c}.name`)}>
                      <Input
                        label="Category name"
                        value={cat.name}
                        onChange={(e) =>
                          patchCat(c, {
                            name: e.target.value,
                            id: slugId(e.target.value) || cat.id,
                          })
                        }
                        placeholder="Getting started"
                      />
                    </WzField>
                  </GridItem>
                  <GridItem xs={12}>
                    <Select
                      label="Icon"
                      value={cat.icon}
                      onChange={(e) => patchCat(c, { icon: e.target.value })}>
                      {ICONS.map((ic) => (
                        <option key={ic.id} value={ic.id}>
                          {ic.label}
                        </option>
                      ))}
                    </Select>
                  </GridItem>
                </Grid>

                <Divider />

                <h4 className="wz-sub-heading">Articles</h4>
                <Stack spacing={2}>
                  {articles.map((a, i) => (
                    <Collapse
                      key={i}
                      title={a.title || `Article ${i + 1}`}
                      defaultOpen={i === 0}>
                      <div className="collapse-body">
                        <Grid container spacing={2}>
                          <GridItem xs={12}>
                            <WzField
                              error={err(
                                `categories.${c}.articles.${i}.title`,
                              )}>
                              <Input
                                label="Title"
                                value={a.title}
                                onChange={(e) =>
                                  patchArticle(c, i, {
                                    title: e.target.value,
                                  })
                                }
                                placeholder="Creating your first page"
                              />
                            </WzField>
                          </GridItem>
                          <GridItem xs={12}>
                            <Input
                              label="Excerpt"
                              value={a.excerpt}
                              onChange={(e) =>
                                patchArticle(c, i, { excerpt: e.target.value })
                              }
                              placeholder="One sentence shown in search results."
                            />
                          </GridItem>
                          <GridItem xs={12}>
                            <Input
                              label="Updated"
                              value={a.updated}
                              onChange={(e) =>
                                patchArticle(c, i, { updated: e.target.value })
                              }
                              placeholder="2026-08-01"
                            />
                          </GridItem>
                          <GridItem xs={12}>
                            <Textarea
                              label="Content (markdown)"
                              rows={10}
                              value={a.content}
                              onChange={(e) =>
                                patchArticle(c, i, {
                                  content: e.target.value,
                                })
                              }
                              placeholder={
                                "## A heading\n\nSome **bold** text and a list:\n\n- First item\n- Second item\n\n```js\nconst x = 1;\n```"
                              }
                            />
                          </GridItem>
                        </Grid>
                        <div className="item-actions">
                          <RemoveButton
                            onClick={() => removeArticle(c, i)}
                            label="Remove article"
                          />
                        </div>
                      </div>
                    </Collapse>
                  ))}
                </Stack>
                <Button
                  variant="secondary"
                  onClick={() => addArticle(c)}
                  style={{ marginTop: 12 }}>
                  <IconPlus size={16} /> Add article
                </Button>

                <div className="item-actions" style={{ marginTop: 16 }}>
                  <RemoveButton
                    onClick={() => removeCat(c)}
                    label="Remove category"
                  />
                </div>
              </div>
            </Collapse>
          );
        })}
      </Stack>

      <Button variant="secondary" onClick={addCat} style={{ marginTop: 12 }}>
        <IconPlus size={16} /> Add category
      </Button>
    </div>
  );
}
