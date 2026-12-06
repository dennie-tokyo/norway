$(function() {
    var gallery = $('#main_photo');
    var loader = $('#loadimg');
    var page = Number(gallery.attr('data-page')) || 1;
    var loading = false;
    var finished = false;

    $(window).bind('scroll.photos', function() {
        var remaining = $(document).height() - $(window).height() - $(window).scrollTop();
        if (remaining > 300) {
            return;
        }
        if (loading || finished) {
            return;
        }

        loading = true;
        loader.empty().append($('<img>').attr({
            src: gallery.attr('data-loading-url'),
            alt: '読み込み中'
        }));

        $.ajax({
            url: gallery.attr('data-photos-url'),
            data: {no: page + 1},
            dataType: 'html',
            type: 'GET'
        }).done(function(data) {
            loader.empty();
            if ($.trim(data) === '') {
                finished = true;
                $(window).unbind('scroll.photos');
            } else {
                gallery.append(data);
                page += 1;
            }
        }).fail(function() {
            loader.text('写真を読み込めませんでした。スクロールすると再試行します。');
        }).always(function() {
            loading = false;
        });
    });

    $('html,body').animate({scrollTop: 0}, '1');
});
