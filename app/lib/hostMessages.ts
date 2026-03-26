type GameHostResponseType =
  | "gameStart" | "correct" | "wrong" | "question" | "catInBag" | "auction" | "roundChange" | "final";

const MESSAGES: Record<"en" | "ru", Record<GameHostResponseType, string[]>> = {
  en: {
    gameStart: [
      "Let's get this show on the road!",
      "Welcome, contestants! Time to test your knowledge!",
      "The game is about to begin. Good luck to all!",
      "Here we go! May the best mind win!",
      "Buckle up — it's game time!",
    ],
    correct: [
      "Correct! Well done!",
      "Absolutely right! Brilliant!",
      "That's the answer! Excellent!",
      "Spot on! You're on fire!",
      "Yes! That's exactly it!",
    ],
    wrong: [
      "Wrong answer. Better luck next time!",
      "Unfortunately, that's not it.",
      "Not quite. The board is still open!",
      "Incorrect. Don't give up!",
      "That's a miss. Next question!",
    ],
    question: [
      "Think carefully...",
      "Take your time...",
      "The clock is ticking...",
      "Who's got the answer?",
      "Let's hear it!",
    ],
    catInBag: [
      "Cat in the bag! What's your bet?",
      "A surprise awaits! Place your wager!",
      "The cat's out of the bag — or is it? Name your bet!",
      "Mystery question! How much do you dare?",
      "Hidden category! What's your stake?",
    ],
    auction: [
      "Auction! Place your bids!",
      "It's an auction! Who'll take it?",
      "Bidding starts now! Make your move!",
      "The floor is open for bids!",
      "Auction round! Show me the money!",
    ],
    roundChange: [
      "Round complete! On to the next!",
      "Well played! Next round incoming!",
      "Scores are in. Round two, here we go!",
      "Halfway there! Let's keep the momentum!",
      "New round, new chances!",
    ],
    final: [
      "The final round! Place your bets!",
      "This is it — the grand finale!",
      "One last round! Make it count!",
      "The moment of truth! Final bets!",
      "All or nothing! Final round!",
    ],
  },
  ru: {
    gameStart: [
      "Поехали! Время проверить знания!",
      "Добро пожаловать! Удачи всем участникам!",
      "Игра начинается. Пусть победит сильнейший!",
      "Погнали! Удачи!",
      "Внимание, игра! Всем удачи!",
    ],
    correct: [
      "Верно! Молодец!",
      "Абсолютно правильно! Браво!",
      "Именно так! Отлично!",
      "Точно в цель! Продолжайте в том же духе!",
      "Да! Именно этот ответ!",
    ],
    wrong: [
      "Неверно. В следующий раз повезёт!",
      "К сожалению, это не так.",
      "Не совсем. Доска ещё открыта!",
      "Неправильно. Не сдавайтесь!",
      "Промах. Следующий вопрос!",
    ],
    question: [
      "Подумайте хорошенько...",
      "Не торопитесь...",
      "Время пошло...",
      "Кто знает ответ?",
      "Ваш ответ!",
    ],
    catInBag: [
      "Кот в мешке! Какая ваша ставка?",
      "Сюрприз! Делайте ставку!",
      "Кот в мешке — или нет? Назовите ставку!",
      "Вопрос-загадка! Сколько рискуете?",
      "Скрытая категория! Ваша ставка?",
    ],
    auction: [
      "Аукцион! Делайте ставки!",
      "Аукцион! Кто возьмёт вопрос?",
      "Торги открыты! Ваш ход!",
      "Принимаются ставки!",
      "Раунд аукциона! Покажите, на что способны!",
    ],
    roundChange: [
      "Раунд завершён! Переходим к следующему!",
      "Отлично сыграно! Следующий раунд!",
      "Счёт подведён. Второй раунд!",
      "Полпути пройдено! Держим темп!",
      "Новый раунд — новые шансы!",
    ],
    final: [
      "Финальный раунд! Делайте ставки!",
      "Вот оно — грандиозный финал!",
      "Последний раунд! Всё или ничего!",
      "Момент истины! Финальные ставки!",
      "Всё решается сейчас! Финальный раунд!",
    ],
  },
};

const GAME_RESPONSE_TYPES: GameHostResponseType[] = [
  "gameStart", "correct", "wrong", "question", "catInBag", "auction", "roundChange", "final",
];

export function getHostMessage(
  responseType: string,
  lang: "en" | "ru"
): string {
  if (!GAME_RESPONSE_TYPES.includes(responseType as GameHostResponseType)) {
    return "";
  }
  const messages = MESSAGES[lang][responseType as GameHostResponseType];
  return messages[Math.floor(Math.random() * messages.length)];
}
