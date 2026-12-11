// 각 주의 선택 직후, 근거를 읽고 다른 주로 이동할 수 있게 한다.
document.querySelectorAll('.practice-card').forEach(function (card) {
  const choices = card.querySelectorAll('button');
  const result = card.querySelector('[role="status"]');
  choices.forEach(function (choice, index) {
    choice.addEventListener('click', function () {
      const correct = index === Number(card.dataset.answer);
      choices.forEach(function (other) {
        other.disabled = true;
      });
      choice.classList.add('selected');
      const verdict = correct ? '맞습니다. ' : '다시 짚어 봅시다. ';
      result.textContent = verdict + card.dataset.help;
    });
  });
});
