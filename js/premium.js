(function () {
  const LOGIN = 'татоп';
  const PASS = 'пеликанстрит6';
  const norm = function (s) { return (s || '').trim().toLowerCase(); };

  $(function () {
    const $root = $('#premium');
    if (!$root.length) return;
    const $alert = $('#premiumAlert');
    const $name = $root.find('input[name="name"]');
    const $pass = $root.find('input[name="pass"]');
    let timer = null;

    function showError(msg) {
      $alert.removeClass('hint error').text(msg).addClass('error');
      clearTimeout(timer);
      timer = setTimeout(function () { $alert.removeClass('error'); }, 2000);
    }

    $('#premiumSubmit').on('click', function (e) {
      e.preventDefault();
      if (norm($name.val()) === LOGIN && norm($pass.val()) === PASS) {
        $('#premium-login').fadeOut(400, function () {
          $('#premium-logged').fadeIn(400).css('display', 'flex');
        });
      } else {
        showError('Неверный логин или пароль');
      }
    });

    $('#premiumHint').on('click', function (e) {
      e.preventDefault();
      clearTimeout(timer);
      $alert.removeClass('hint error');
      if (norm($name.val()) === LOGIN) {
        $alert.addClass('hint').html('<b>Подсказка:</b> адрес лучшей подруги моей "внучки"');
      } else {
        $alert.addClass('error').text('Введите корректный логин');
      }
    });

    $root.on('click', '.pr-play', function () {
      const $btn = $(this);
      const video = $btn.siblings('video')[0];
      $btn.fadeOut(300);
      $btn.closest('.pr-video').addClass('played');
      $(video).attr('controls', true);
      video.play();
    });
  });
})();