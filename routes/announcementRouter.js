const router = require("express").Router();
const announcementController = require("../lib/announcement/announcementController");

router.get("/list", announcementController.list);
router.get("/getList", announcementController.getList);
router.get("/detail", announcementController.detail);
router.get("/search", announcementController.search);
module.exports = router;