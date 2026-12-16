const button = document.querySelector("button");
const answer = document.querySelector("#answer");
const title = document.querySelector("h1");

button.addEventListener("click", () => {
  answer.textContent = "Вы выбрали услугу «" + title.textContent + "»";
});