(function () {
  const LOGIN = 'татоп';
  const PASS = 'пеликанстрит6';
  const STORAGE_KEY = 'premium_unlocked';
  const norm = function (s) { return (s || '').replace(/\s+/g, '').toLowerCase(); };

  $(function () {
    const $root = $('#premium');
    if (!$root.length) return;
    const $alert = $('#premiumAlert');
    const $name = $root.find('input[name="name"]');
    const $pass = $root.find('input[name="pass"]');
    let timer = null;

    function showUnlocked() {
      $('#premium-login').hide();
      $('#premium-logged').css('display', 'flex');
    }

    if (localStorage.getItem(STORAGE_KEY) === '1') {
      showUnlocked();
    }

    function showError(msg) {
      $alert.removeClass('hint error').text(msg).addClass('error');
      clearTimeout(timer);
      timer = setTimeout(function () { $alert.removeClass('error'); }, 2000);
    }

    function handleLogin(e) {
      e.preventDefault();
      if (norm($name.val()) === LOGIN && norm($pass.val()) === PASS) {
        localStorage.setItem(STORAGE_KEY, '1');
        showUnlocked();
      } else {
        showError('Неверный логин или пароль');
      }
    }

    $('#premiumSubmit').on('click', handleLogin);
    $root.find('.pr-form').on('submit', handleLogin);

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
      $btn.hide();
      $btn.closest('.pr-video').addClass('played');
      $(video).attr('controls', true);
      video.play().catch(function (err) { console.error(err); });
    });
  });
})();