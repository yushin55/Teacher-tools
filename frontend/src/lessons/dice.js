// Runs in dice-probability.html. Reuse its dice, chart and roll handler.
get('one').parentElement.hidden = true;
get('one').parentElement.style.display = 'none';
const rollButton = document.querySelector('[data-n]');
document.querySelectorAll('[data-n]').forEach((button) => {
  if (button !== rollButton) button.hidden = true;
});
function setup(count, trials) {
  setDice(count);
  rollButton.dataset.n = trials;
  rollButton.textContent = trials.toLocaleString('ko-KR') + '회 굴리기';
  question.textContent = '주사위 ' + count + '개를 ' + trials + '번 던지면 ' +
    (count === 2 ? '어떤 합이 가장 자주 나올까요?' : '각 눈이 비슷한 횟수로 나올까요?');
}
rollButton.addEventListener('click', () => {
  const outcomes = faces();
  const highest = Math.max(...outcomes.map((v) => counts[v] || 0));
  const modes = outcomes.filter((v) => counts[v] === highest);
  feedback.textContent = '가장 많이 나온 값은 ' + modes.join(', ') + ' (' + highest + '회)입니다. ' +
    (dice === 2 ? '합이 7인 경우는 36가지 중 6가지입니다.' : '각 눈의 이론적 확률은 1/6입니다.');
});
get('clear').addEventListener('click', () => { feedback.textContent = ''; });
