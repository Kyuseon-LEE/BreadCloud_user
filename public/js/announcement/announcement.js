let currentPage = 1;
let totalPage;
let totalCount;
const cache = {};

$(document).ready(function () {
    initEvents();
})

const initEvents = () => {
    getList(currentPage);

    $(document).on('click', '.page-number', function () {
        currentPage = $(this).data('page');
        getList(currentPage);
    });

    $(document).on('click', '#prev-page', function () {
        if (currentPage > 1) {
            currentPage--;
            getList(currentPage);
        }
    });

    $(document).on('click', '#next-page', function () {
        if (currentPage < totalPage) {
            currentPage++;
            getList(currentPage);
        }
    });

    $(document).on('click', '.item', function () {
        let bd_no = $(this).data('bd_no');

        location.href = `/announcement/detail?bd_no=${bd_no}`;
    });
};

async function getList(page) {
    if (cache[page]) {
        appendList(cache[page]);
        createPageNation(totalCount);
        return;
    }

    let result = await axios.get(`/announcement/getList?currentPage=${page}`);

    totalCount = result.data.announcementCount;
    let list = result.data.announcements;

    cache[page] = list;

    createPageNation(totalCount);

    if (list) appendList(list);
}

const createPageNation = (count) => {
    const pagesPerBlock = 10;
    totalPage = Math.ceil(count / 10);

    const currentBlock = Math.ceil(currentPage / pagesPerBlock);
    const startPage = (currentBlock - 1) * pagesPerBlock + 1;
    const endPage = Math.min(startPage + pagesPerBlock - 1, totalPage);

    $('#pagination_wrap').empty();


    $('#pagination_wrap').append(`
        <button id="prev-page" ${currentPage === 1 ? 'disabled' : ''}>이전</button>
    `);

    if (startPage > 1) {
        $('#pagination_wrap').append(`
            <button class="page-number" data-page="1">1</button>
            <span>...</span>
        `);
    }

    for (let i = startPage; i <= endPage; i++) {
        $('#pagination_wrap').append(`
            <button class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>
        `);
    }

    if (endPage < totalPage) {
        $('#pagination_wrap').append(`
            <span>...</span>
            <button class="page-number" data-page="${totalPage}">${totalPage}</button>
        `);
    }

    $('#pagination_wrap').append(`
        <button id="next-page" ${currentPage === totalPage ? 'disabled' : ''}>다음</button>
    `);
};

const appendList = (list) => {
    let template = ``

    list.forEach((item) => {
        template += `
            <tr>
                <td>${item.BD_NO}</td>
                <td class="item" data-bd_no="${item.BD_NO}">${item.BD_TITLE}</td>
            </tr>
        `;
    });

    $('table tbody').html(template);
}