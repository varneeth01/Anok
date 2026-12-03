import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import seoRouter from "./seo/page-router";
import sitemapRouter from "./seo/sitemap-router";
import entityRouter from "./seo/entity-router";
import otherEntities from "./seo/other-entities";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);
app.use(sitemapRouter);
app.use(entityRouter);
app.use(otherEntities);
app.use(seoRouter);

export default app;
