// Runs in fraction-pizza.html. Keep the original drawing and slice controls.
document.querySelector('.help').textContent = '목표 분수만큼 피자를 색칠하고 두 분수 사이에 들어갈 기호를 고르세요.';
get('note').hidden = true;
let target;
function hideAnswer() {
  get('sign').textContent = '?';
  feedback.textContent = '';
}
function setup(a, b, c, d) {
  target = [a, b, c, d];
  question.textContent = a + '/' + b + '  □  ' + c + '/' + d;
  pizzas[0] = { n: b, on: new Set() };
  pizzas[1] = { n: d, on: new Set() };
  render();
  hideAnswer();
}
// The game's body listener renders first; hide its automatic comparison.
document.body.addEventListener('click', (event) => {
  if (event.target.dataset.k !== undefined) hideAnswer();
});
for (const symbol of ['<', '=', '>']) {
  const button = document.createElement('button');
  button.textContent = symbol;
  button.onclick = () => {
    const [a, b, c, d] = target;
    if (pizzas[0].n !== b || pizzas[1].n !== d || pizzas[0].on.size !== a || pizzas[1].on.size !== c) {
      feedback.textContent = '왼쪽은 ' + b + '조각 중 ' + a + '조각, 오른쪽은 ' + d + '조각 중 ' + c + '조각을 색칠해 보세요.';
      return;
    }
    const correct = a * d === b * c ? '=' : a * d > b * c ? '>' : '<';
    const success = symbol === correct;
    get('sign').textContent = success ? correct : '?';
    feedback.textContent = success ? '정답이에요! ' + a + '/' + b + ' ' + correct + ' ' + c + '/' + d : '색칠한 넓이를 다시 비교해 보세요.';
  };
  get('choices').append(button);
}
