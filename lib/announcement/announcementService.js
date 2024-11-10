const CLASS_NAME = '[announcementService]';
const announcementDao = require('./announcementDao');

const announcementService = {

    getAllAnnouncement: async (req) => {
        console.log(CLASS_NAME.concat('getAllAnnouncement()'));

        const { itemsPerPage = 10, currentPage = 1 } = req.query;
        const offset = (currentPage - 1) * itemsPerPage;


        try {
            const announcements = await announcementDao.selectAllAnnouncement(itemsPerPage, offset);
            const announcementCount = await announcementDao.selectAllAnnouncementCount();

            return { announcements, announcementCount };

        } catch (err) {
            console.log(CLASS_NAME.concat(err));
            return err;
        }
    },

    getAnnounceDetail: async (req) => {
        console.log(CLASS_NAME.concat('getAnnounceDetail()'));

        let bd_no = req.query.bd_no;
        try {
            return await announcementDao.selectAnnouncement(bd_no);

        } catch (err) {
            console.log(CLASS_NAME.concat(err));
            return err;

        }

    }
}

module.exports = announcementService;