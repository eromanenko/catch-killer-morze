(function () {
  const TOTAL = 7;
  const CODE = 'ВЖСЛОДА';
  const STORAGE_KEY = 'alice_unlocked';
  // латинские двойники -> кириллица
  const LOOKALIKE = { A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', K: 'К', M: 'М', O: 'О', P: 'Р', T: 'Т', X: 'Х' };
  const norm = function (ch) { ch = ch.toUpperCase(); return LOOKALIKE[ch] || ch; };

  $(function () {
    const $c = $('#aliceSquares');
    if (!$c.length) return;
    const $err = $('#aliceErrorMsg');

    for (let i = 1; i <= TOTAL; i++) {
      const $w = $('<div>', { class: 'square-input-wrapper' });
      const $in = $('<input>', { type: 'text', class: 'square-input', maxlength: 1, 'data-index': i, autocomplete: 'off', 'aria-label': 'Область ' + i });
      const $ov = $('<div>', { class: 'square-overlay', css: { backgroundImage: "url('./assets/alice/kod_" + i + ".webp')" } });
      $w.append($in).append($ov);
      $c.append($w);
    }

    const at = function (i) { return $c.find('.square-input[data-index="' + i + '"]'); };

    $c.on('input', '.square-input', function () {
      const $t = $(this);
      const v = norm(($t.val() || '').slice(-1));
      $t.val(v);
      const $ov = $t.siblings('.square-overlay');
      if (v) { $ov.addClass('hidden'); $t.addClass('active'); } else { $ov.removeClass('hidden'); $t.removeClass('active'); }
      const idx = parseInt($t.data('index'), 10);
      if (v && idx < TOTAL) at(idx + 1).focus();
    });

    $c.on('keydown', '.square-input', function (e) {
      const $t = $(this);
      const idx = parseInt($t.data('index'), 10);
      if (e.key === 'Enter') { e.preventDefault(); submit(); return; }
      if (e.key === 'Backspace' && $t.val() === '' && idx > 1) {
        const $p = at(idx - 1);
        $p.val('').focus();
        $p.siblings('.square-overlay').removeClass('hidden');
        $p.removeClass('active');
      }
      if (e.key === 'ArrowLeft' && idx > 1) at(idx - 1).focus();
      if (e.key === 'ArrowRight' && idx < TOTAL) at(idx + 1).focus();
    });

    let errTimer = null;
    function showError(msg) {
      clearTimeout(errTimer);
      $err.text(msg).show();
      errTimer = setTimeout(function () { $err.hide(); }, 2300);
    }

    function showUnlocked() {
      $('#alice-login').hide();
      $('#alice-konvert').css('display', 'flex');
      $('#alice-title').text('Ура! Вы ввели правильный код и теперь можете узнать все подробности о моём дне рождения:');
    }

    if (localStorage.getItem(STORAGE_KEY) === '1') {
      showUnlocked();
    }

    function submit() {
      let code = '';
      $c.find('.square-input').each(function () { code += $(this).val(); });
      if (code.length < TOTAL) { showError('Введите все 7 символов'); return; }
      if (code === CODE) {
        localStorage.setItem(STORAGE_KEY, '1');
        showUnlocked();
      } else {
        showError('Неверный код');
        $c.find('.square-input').val('').removeClass('active');
        $c.find('.square-overlay').removeClass('hidden');
        at(1).focus();
      }
    }

    $('#aliceSubmit').on('click', submit);
  });
})();