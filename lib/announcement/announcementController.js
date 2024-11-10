const CLASS_NAME = '[announcementController]';
const announcementService = require('./announcementService');

const announcementController = {

    list: (req, res) => {
        console.log(CLASS_NAME.concat('list()'));

        res.render('announcement/announcement_list');

    },

    getList: (req, res) => {

        console.log(CLASS_NAME.concat('getList()'));

        announcementService.getAllAnnouncement(req)
            .then(announcements => {
                if (announcements)
                    res.json(announcements);

                else
                    res.json({message: 'NO_DATA'});

            })
            .catch(err => {
                res.json({message: 'DB_ERROR'});

            });
    },

    detail: (req, res) => {
        console.log(CLASS_NAME.concat('detail()'));

        announcementService.getAnnounceDetail(req)
            .then(announcement => {
                if (announcement) {
                    console.log(announcement)
                    res.render('announcement/announcement_detail', {announcement: announcement});
                }
                else
                    res.render('error/error');
            });
    },

    search: (req, res) => {
        console.log(CLASS_NAME.concat('search()'));

        announcementService.getSearchAnnouncement(req)
            .then(announcements => {
                if (announcements)
                    res.json(announcements);

                else
                    res.json({message: 'NO_DATA'});
            });
    }
}

module.exports = announcementController;