import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import postsRouter from "./posts";
import engagementsRouter from "./engagements";
import workoutsRouter from "./workouts";
import mealsRouter from "./meals";
import progressRouter from "./progress";
import socialRouter from "./social";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(postsRouter);
router.use(engagementsRouter);
router.use(workoutsRouter);
router.use(mealsRouter);
router.use(progressRouter);
router.use(socialRouter);

export default router;
