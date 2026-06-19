const screens = {
  menu: document.getElementById("menuScreen"),
  help: document.getElementById("helpScreen"),
  code: document.getElementById("codeScreen"),
  job: document.getElementById("jobScreen"),
  battle: document.getElementById("battleScreen"),
  shop: document.getElementById("shopScreen"),
  end: document.getElementById("endScreen"),
  rank: document.getElementById("rankScreen"),
};

const $ = (id) => document.getElementById(id);

const WALLET_KEY = "cardDungeonWalletV2";
const MY_CODE_KEY = "cardDungeonMyOneTimeCodeV1";
const USED_GIFT_CODES_KEY = "cardDungeonUsedGiftCodesV2";
const MENU_BONUS_KEY = "cardDungeonMenuShopBonusGivenV1";
const SHORT_CODE_SECRET = "WJ_CARD_DUNGEON_SHORT_CODE_V1";

const baseCards = [
  { name: "검 공격", emoji: "⚔️", desc: "상대에게 24 피해", type: "attack", value: 24, label: "공격" },
  { name: "강타", emoji: "💥", desc: "상대에게 34 피해", type: "attack", value: 34, label: "강공격" },
  { name: "방패", emoji: "🛡️", desc: "다음 상대 공격 피해 절반", type: "shield", value: 1, label: "방어" },
  { name: "회복 물약", emoji: "🧪", desc: "내 체력 42 회복", type: "heal", value: 42, label: "회복" },
  { name: "번개", emoji: "⚡", desc: "상대에게 38 피해", type: "attack", value: 38, label: "마법" },
  { name: "독", emoji: "☠️", desc: "2턴 동안 독 피해", type: "poison", value: 2, poisonDamage: 17, label: "독" },
  { name: "도박 카드", emoji: "🎲", desc: "성공 35 피해 / 실패 내 피해", type: "gamble", value: 35, failDamage: 15, label: "운" },
];

const shopCards = [
  { name: "미스터리 야구공", emoji: "⚾", desc: "직구시 상대 55 피해 / 변화구시 25 피해", type: "gamble", value: 55, failDamage: 25, label: "희귀 운", price: 120 },
  { name: "대회복", emoji: "💖", desc: "내 체력 85 회복", type: "heal", value: 85, label: "상점 회복", price: 150 },
  { name: "비장의 무기", emoji: "🃏", desc: "상대에게 300 피해", type: "attack", value: 300, label: "상점 공격", price: 370 },
  { name: "체력 초기화", emoji: "💖", desc: "내 체력 초기화", type: "heal", value: 250, label: "상점 회복", price: 250 },
  { name: "사약", emoji: "⚗️", desc: "10턴 동안 강한 독", type: "poison", value: 10, poisonDamage: 21, label: "상점 독", price: 180 },
  { name: "용의 일격", emoji: "🐲", desc: "상대에게 80 피해", type: "attack", value: 80, label: "희귀 공격", price: 117 },
  { name: "철벽 방패", emoji: "🔒", desc: "다음 피해 15%만 받음", type: "megaShield", value: 0.15, label: "희귀 방어", price: 110 },
  { name: "후퇴", emoji: "🏃", desc: "다음 피해 거의 없음", type: "megaShield", value: 0, label: "희귀 방어", price: 150 },
  { name: "행운의 별", emoji: "🌟", desc: "성공 110 피해 / 실패 35 피해", type: "gamble", value: 95, failDamage: 35, label: "희귀 운", price:150 },
];

const monsters = [
  { name: "요괴", emoji: "👻", hp: 70, attack: 12, gold: 22, score: 120, aiLevel: 1 },
  { name: "좀비", emoji: "🧟", hp: 105, attack: 22, gold: 34, score: 230, aiLevel: 2 },
  { name: "스켈레톤", emoji: "💀", hp: 135, attack: 28, gold: 45, score: 360, aiLevel: 3 },
  { name: "도적", emoji: "⚔️", hp: 175, attack: 37, gold: 60, score: 520, aiLevel: 4 },
  { name: "암살자", emoji: "🩸", hp: 260, attack: 48, gold: 95, score: 850, aiLevel: 5 },
  { name: "그림자 사신", emoji: "🧛‍♂️", hp: 400, attack: 58, gold: 135, score: 1200, aiLevel: 6 },
  { name: "드래곤", emoji: "🐉", hp: 600, attack: 68, gold: 150, score: 1500, aiLevel: 7 },
  { name: "용암 거인", emoji: "🌋", hp: 730, attack: 77, gold: 165, score: 1750, aiLevel: 8 },
  { name: "차원 마법사", emoji: "🌀", hp: 860, attack: 85, gold: 185, score: 2050, aiLevel: 9 },
  { name: "우주의 지배자", emoji: "🪐", hp: 1000, attack: 94, gold: 220, score: 2500, aiLevel: 10 },
  { name: "심해의 괴수", emoji: "🦑", hp: 1150, attack: 102, gold: 245, score: 2900, aiLevel: 11 },
  { name: "천둥 기사", emoji: "⚡", hp: 1320, attack: 110, gold: 270, score: 3350, aiLevel: 12 },
  { name: "저주받은 왕", emoji: "👑", hp: 1500, attack: 118, gold: 300, score: 3850, aiLevel: 13 },
  { name: "블랙홀 악마", emoji: "🕳️", hp: 1700, attack: 128, gold: 340, score: 4500, aiLevel: 14 },
  { name: "최종 보스", emoji: "🌌", hp: 2000, attack: 140, gold: 420, score: 6000, aiLevel: 15 },
];

  
let player = {};
let monster = {};
let deck = [];
let hand = [];
let floor = 0;
let gameEnded = false;
let logCount = 0;
let currentTurn = "menu";
let enemyTimer = null;
let shopReturnScreen = "menu";
let menuShopBonusGiven = localStorage.getItem(MENU_BONUS_KEY) === "yes";

function safeJsonParse(text, fallback) {
  try {
    return JSON.parse(text) || fallback;
  } catch (e) {
    return fallback;
  }
}

function loadWallet() {
  const saved = safeJsonParse(localStorage.getItem(WALLET_KEY), {});

  player.name = saved.name || player.name || "";
  player.gold = Number.isFinite(Number(saved.gold)) ? Number(saved.gold) : 0;
  player.silver = Number.isFinite(Number(saved.silver)) ? Number(saved.silver) : 0;

  if ($("playerNameInput") && player.name) {
    $("playerNameInput").value = player.name;
  }

  ensureMyCodeExists();
  refreshWalletTexts();
  refreshMyCodeText();
}

function saveWallet() {
  if (!player) return;

  const nameFromInput = $("playerNameInput") ? $("playerNameInput").value.trim() : "";
  const data = {
    name: player.name || nameFromInput || "용사",
    gold: Math.max(0, Math.floor(Number(player.gold) || 0)),
    silver: Math.max(0, Math.floor(Number(player.silver) || 0)),
  };

  localStorage.setItem(WALLET_KEY, JSON.stringify(data));

  player.name = data.name;
  player.gold = data.gold;
  player.silver = data.silver;

  refreshWalletTexts();
}

function refreshWalletTexts() {
  const gold = Math.max(0, Math.floor(Number(player.gold) || 0));
  const silver = Math.max(0, Math.floor(Number(player.silver) || 0));
  const text = `현재 보유: 금 ${gold}개 / 은 ${silver}개`;

  if ($("menuWalletText")) $("menuWalletText").textContent = text;
  if ($("giftMoneyText")) $("giftMoneyText").textContent = text;
  if ($("shopMoneyText") && screens.shop.classList.contains("active")) $("shopMoneyText").textContent = text;
}

function simpleHash(text) {
  let hash = 0;

  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }

  return hash.toString(36).toUpperCase().padStart(6, "0").slice(-6);
}

function randomDigitPiece() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function numericHash(text) {
  let hash = 2166136261;

  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  return hash % 100000000;
}

function normalizeFriendCode(raw) {
  return String(raw || "")
    .trim()
    .replace(/[^0-9]/g, "");
}

function formatFriendCode(cleanCode) {
  const clean = normalizeFriendCode(cleanCode);

  if (clean.length === 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4)}`;
  }

  return cleanCode || "";
}

function isValidFriendCode(raw) {
  const clean = normalizeFriendCode(raw);
  return /^\d{8}$/.test(clean);
}

function makeMyCode() {
  return `${randomDigitPiece()}-${randomDigitPiece()}`;
}

function ensureMyCodeExists() {
  let code = localStorage.getItem(MY_CODE_KEY);

  if (!isValidFriendCode(code)) {
    code = makeMyCode();
    localStorage.setItem(MY_CODE_KEY, code);
  }

  return code;
}

function refreshMyCodeText() {
  const code = ensureMyCodeExists();

  if ($("myCodeOutput")) {
    $("myCodeOutput").value = code;
  }
}

function createNewMyCode() {
  const code = makeMyCode();
  localStorage.setItem(MY_CODE_KEY, code);
  refreshMyCodeText();

  if ($("codeMessage")) {
    $("codeMessage").textContent = "내 일회용 코드가 새로 만들어졌습니다. 친구에게 이 코드를 보내세요.";
  }
}

function normalizeGiftCode(raw) {
  return String(raw || "")
    .trim()
    .replace(/[^0-9]/g, "");
}

function makeLockedGiftCode(targetCode, amount) {
  const target = normalizeFriendCode(targetCode);
  const cleanAmount = Math.max(1, Math.min(999, Math.floor(Number(amount) || 1)));
  const number = numericHash(`SEND|${target}|${cleanAmount}|${SHORT_CODE_SECRET}`);
  const cleanCode = String(number).padStart(8, "0");

  return formatFriendCode(cleanCode);
}

function parseLockedGiftCode(raw, myCode) {
  const code = normalizeGiftCode(raw);
  const target = normalizeFriendCode(myCode);

  if (!/^\d{8}$/.test(code)) {
    return { ok: false, message: "지급 코드는 1234-5678 같은 숫자 8자리로 입력해주세요." };
  }

  for (let amount = 1; amount <= 999; amount++) {
    const correct = normalizeGiftCode(makeLockedGiftCode(target, amount));

    if (code === correct) {
      return { ok: true, code: formatFriendCode(code), amount, target };
    }
  }

  return { ok: false, message: "내 코드용 지급 코드가 아닙니다. 코드를 다시 확인하세요." };
}

function getUsedGiftCodes() {
  return safeJsonParse(localStorage.getItem(USED_GIFT_CODES_KEY), []);
}

function saveUsedGiftCodes(codes) {
  localStorage.setItem(USED_GIFT_CODES_KEY, JSON.stringify(codes.slice(-300)));
}

function openCodeScreen() {
  ensureMenuShopPlayer();
  refreshWalletTexts();
  refreshMyCodeText();

  if ($("giftCodeOutput")) $("giftCodeOutput").value = "";
  if ($("codeMessage")) $("codeMessage").textContent = "";

  showScreen("code");
}

function createFriendGiftCode() {
  ensureMenuShopPlayer();

  const friendCode = $("friendCodeInput").value;
  const amount = Math.floor(Number($("giftAmountInput").value));

  if (!isValidFriendCode(friendCode)) {
    $("codeMessage").textContent = "친구의 내 코드를 정확히 입력해주세요. 예: 1234-5678";
    return;
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    $("codeMessage").textContent = "보낼 금 개수를 1개 이상으로 적어주세요.";
    return;
  }

  if (amount > player.gold) {
    $("codeMessage").textContent = "금이 부족합니다!";
    return;
  }

  player.gold -= amount;

  const code = makeLockedGiftCode(friendCode, amount);
  $("giftCodeOutput").value = code;
  $("codeMessage").textContent = `친구용 지급 코드 생성 완료! 금 ${amount}개가 내 지갑에서 빠졌습니다. 이 지급 코드를 친구에게 보내세요.`;

  saveWallet();
}

function redeemGiftCode() {
  ensureMenuShopPlayer();

  const myCode = normalizeFriendCode(ensureMyCodeExists());
  const parsed = parseLockedGiftCode($("redeemCodeInput").value, myCode);

  if (!parsed.ok) {
    $("codeMessage").textContent = parsed.message;
    return;
  }

  const used = getUsedGiftCodes();

  if (used.includes(parsed.code)) {
    $("codeMessage").textContent = "이미 사용한 지급 코드입니다!";
    return;
  }

  used.push(parsed.code);
  saveUsedGiftCodes(used);

  player.gold += parsed.amount;
  $("redeemCodeInput").value = "";

  const oldCode = formatFriendCode(myCode);
  const newCode = makeMyCode();
  localStorage.setItem(MY_CODE_KEY, newCode);
  refreshMyCodeText();

  $("codeMessage").textContent = `성공! 금 ${parsed.amount}개를 받았습니다. 🎉 기존 내 코드(${oldCode})는 사용 완료되어 새 코드로 바뀌었습니다.`;

  saveWallet();
}

async function copyTextFrom(id, successMessage, emptyMessage) {
  const el = $(id);
  const text = el ? el.value.trim() : "";

  if (!text) {
    if ($("codeMessage")) $("codeMessage").textContent = emptyMessage;
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    el.select();
    document.execCommand("copy");
  }

  if ($("codeMessage")) $("codeMessage").textContent = successMessage;
}

function copyMyCode() {
  copyTextFrom("myCodeOutput", "내 코드를 복사했습니다!", "먼저 내 코드를 만들어주세요.");
}

function copyFriendGiftCode() {
  copyTextFrom("giftCodeOutput", "친구용 지급 코드를 복사했습니다!", "먼저 친구용 지급 코드를 만들어주세요.");
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
  $("menuBtn").classList.toggle("hidden", name === "menu");
}

function addLog(text, important = false) {
  const logList = $("logList");
  if (!logList) return;

  logCount++;
  const item = document.createElement("div");
  item.className = important ? "log-item important" : "log-item";
  item.textContent = `${logCount}. ${text}`;
  logList.prepend(item);

  while (logList.children.length > 12) {
    logList.removeChild(logList.lastChild);
  }
}

function clearLog() {
  $("logList").innerHTML = "";
  logCount = 0;
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function setTurn(turn) {
  currentTurn = turn;

  const names = {
    menu: "",
    player: "내 턴",
    playerAction: "내 행동",
    enemyThinking: "상대 생각 중...",
    enemy: "상대 턴",
    win: "승리!",
  };

  if ($("turnText")) {
    $("turnText").textContent = names[turn] || "";
  }

  const canUse = turn === "player" && !gameEnded && monster.hp > 0;

  document.querySelectorAll(".battle-card").forEach((btn) => {
    btn.disabled = !canUse;
  });

  if ($("drawBtn")) {
    $("drawBtn").disabled = !canUse;
  }
}

function ensureMenuShopPlayer() {
  if (!player.name) {
    player.name = $("playerNameInput").value.trim() || "용사";
  }

  if (deck.length === 0) {
    deck = [...baseCards];
  }

  if (typeof player.gold !== "number") player.gold = 0;
  if (typeof player.silver !== "number") player.silver = 0;
  if (typeof player.score !== "number") player.score = 0;

  if (!menuShopBonusGiven) {
    player.gold += 100;
    player.silver += 10;
    menuShopBonusGiven = true;
    localStorage.setItem(MENU_BONUS_KEY, "yes");
    saveWallet();
  }

  refreshWalletTexts();
}

function openMenuShop() {
  ensureMenuShopPlayer();
  shopReturnScreen = "menu";
  renderShop();
  showScreen("shop");
}

function paySilver(amount) {
  if (player.silver >= amount) {
    player.silver -= amount;
    return true;
  }

  if (player.gold >= 1) {
    player.gold--;
    player.silver += 5;
    addLog("금 1개를 은 5개로 자동 교환했습니다.", true);
    player.silver -= amount;
    return true;
  }

  return false;
}

function startJobSelect() {
  player.name = $("playerNameInput").value.trim() || player.name || "용사";
  showScreen("job");
}

function chooseJob(job) {
  if (enemyTimer) clearTimeout(enemyTimer);

  floor = 0;
  gameEnded = false;
  hand = [];
  clearLog();

  if (deck.length === 0) {
    deck = [...baseCards];
  }

  const gold = typeof player.gold === "number" ? player.gold : 0;
  const silver = typeof player.silver === "number" ? player.silver : 3;

  const base = {
    ...player,
    gold,
    silver,
    score: 0,
    shieldRate: 1,
    poisonTurn: 0,
    poisonDamage: 0,
  };

  if (job === "warrior") {
    player = { ...base, job: "전사", avatar: "🛡️", maxHp: 170, hp: 170, bonusAttack: 6, lightningBonus: 0, scoreRate: 1 };
  }

  if (job === "mage") {
    player = { ...base, job: "마법사", avatar: "🔥", maxHp: 130, hp: 130, bonusAttack: 0, lightningBonus: 18, scoreRate: 1 };
  }

  if (job === "rogue") {
    player = { ...base, job: "해적", avatar: "🗡️", maxHp: 142, hp: 142, bonusAttack: 10, lightningBonus: 0, scoreRate: 1.25 };
  }

  saveWallet();

  addLog(`${player.name}님이 ${player.job} 선택!`, true);
  addLog(`현재 보유: 금 ${player.gold}개 / 은 ${player.silver}개`, true);

  nextFloor();
  showScreen("battle");
}

function nextFloor() {
  if (enemyTimer) clearTimeout(enemyTimer);

  if (floor >= monsters.length) {
    endGame(true);
    return;
  }

  const base = monsters[floor];

  monster = {
    ...base,
    maxHp: base.hp,
    poisonTurn: 0,
    poisonDamage: 0,
    defense: false,
    focus: 0,
  };

  floor++;
  hand = drawCards(5);

  $("nextBtn").classList.add("hidden");
  $("shopBtn").classList.add("hidden");
  $("drawBtn").classList.remove("hidden");

  addLog(`${floor}층 ${monster.name} 등장!`, true);

  setTurn("player");
  updateUI();
}

function drawCards(count) {
  const result = [];

  for (let i = 0; i < count; i++) {
    result.push(randomFrom(deck));
  }

  return result;
}

function updateUI() {
  if (!player.maxHp || !monster.maxHp) return;

  $("playerTitle").textContent = `${player.name} (${player.job})`;
  $("playerAvatar").textContent = player.avatar;
  $("playerHpText").textContent = `HP ${Math.max(0, player.hp)} / ${player.maxHp}`;
  $("moneyText").textContent = `금 ${player.gold}개 / 은 ${player.silver}개`;
  $("scoreText").textContent = `점수 ${Math.floor(player.score)}`;

  $("monsterName").textContent = monster.name;
  $("monsterEmoji").textContent = monster.emoji;
  $("monsterHpText").textContent = `HP ${Math.max(0, monster.hp)} / ${monster.maxHp}`;
  $("floorText").textContent = `${floor}층`;
  $("enemyAttackText").textContent = `공격력 ${monster.attack}`;
  $("enemyGoldText").textContent = `보상 금 ${monster.gold}개`;

  $("playerShieldTag").textContent =
    player.shieldRate < 1 ? `방패 있음` : "방패 없음";

  $("playerPoisonTag").textContent =
    player.poisonTurn > 0 ? `독 ${player.poisonTurn}턴` : "독 없음";

  $("enemyShieldTag").textContent =
    monster.defense ? "상대 방어 중" : "방어 없음";

  $("enemyPoisonTag").textContent =
    monster.poisonTurn > 0 ? `독 ${monster.poisonTurn}턴` : "독 없음";

  $("playerHpBar").style.width = `${clamp((player.hp / player.maxHp) * 100, 0, 100)}%`;
  $("monsterHpBar").style.width = `${clamp((monster.hp / monster.maxHp) * 100, 0, 100)}%`;

  renderCards();
  setTurn(currentTurn);
}

function renderCards() {
  const area = $("cardArea");
  area.innerHTML = "";

  hand.forEach((card, index) => {
    const btn = document.createElement("button");
    btn.className = `battle-card ${card.type}`;

    btn.innerHTML = `
      <div>
        <div class="card-emoji">${card.emoji}</div>
        <h3>${card.name}</h3>
        <p>${card.desc}</p>
      </div>
      <span class="card-type">${card.label}</span>
    `;

    btn.disabled = currentTurn !== "player" || gameEnded || monster.hp <= 0;
    btn.onclick = () => useCard(card, index);

    area.appendChild(btn);
  });
}

function animateHit(target) {
  const el = target === "player"
    ? document.querySelector(".player-box")
    : document.querySelector(".enemy-box");

  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

function animatePulse(target) {
  const el = target === "player"
    ? document.querySelector(".player-box")
    : document.querySelector(".enemy-box");

  el.classList.remove("pulse");
  void el.offsetWidth;
  el.classList.add("pulse");
}

function useCard(card, index) {
  if (currentTurn !== "player" || gameEnded || monster.hp <= 0) return;

  setTurn("playerAction");
  hand.splice(index, 1);

  let text = "";

  if (card.type === "attack") {
    let damage = card.value + (player.bonusAttack || 0);

    if (player.job === "마법사" && card.name === "번개") {
      damage += player.lightningBonus;
    }

    if (monster.defense) {
      damage = Math.floor(damage / 2);
      monster.defense = false;
      text += "상대가 방어해서 피해 절반! ";
    }

    monster.hp -= damage;
    animateHit("enemy");
    text += `${card.name}! ${damage} 피해.`;
  }

  if (card.type === "heal") {
    player.hp = clamp(player.hp + card.value, 0, player.maxHp);
    animatePulse("player");
    text = `${card.name}! 체력 ${card.value} 회복.`;
  }

  if (card.type === "shield") {
    player.shieldRate = 0.5;
    animatePulse("player");
    text = "방패 사용! 다음 피해 절반.";
  }

  if (card.type === "megaShield") {
    player.shieldRate = 0.25;
    animatePulse("player");
    text = "철벽 방패 사용! 다음 피해 크게 감소.";
  }

  if (card.type === "poison") {
    monster.poisonTurn = card.value;
    monster.poisonDamage = card.poisonDamage || 10;
    text = `${monster.name}이 독에 걸림!`;
  }

  if (card.type === "gamble") {
    if (Math.random() < 0.5) {
      let damage = card.value;

      if (monster.defense) {
        damage = Math.floor(damage / 2);
        monster.defense = false;
      }

      monster.hp -= damage;
      animateHit("enemy");
      text = `도박 성공! ${damage} 피해.`;
    } else {
      const fail = card.failDamage || 18;
      player.hp -= fail;
      animateHit("player");
      text = `도박 실패! 내 체력 -${fail}`;
    }
  }

  addLog(text);

  if (monster.hp <= 0) {
    winBattle();
    return;
  }

  if (player.hp <= 0) {
    endGame(false);
    return;
  }

  updateUI();

  addLog("상대가 생각 중...");
  setTurn("enemyThinking");
  enemyTimer = setTimeout(monsterTurn, 1400);
}

function monsterTurn() {
  enemyTimer = null;

  if (gameEnded || monster.hp <= 0) return;

  setTurn("enemy");

  if (monster.poisonTurn > 0) {
    monster.hp -= monster.poisonDamage;
    monster.poisonTurn--;
    animateHit("enemy");
    addLog(`${monster.name} 독 피해 ${monster.poisonDamage}`);

    if (monster.hp <= 0) {
      winBattle();
      return;
    }
  }

  const action = chooseAiAction();

  if (action === "attack") {
    enemyAttack(monster.attack, `${monster.name}의 공격!`);
  }

  if (action === "strongAttack") {
    enemyAttack(monster.attack + 13, `${monster.name}의 강공격!`);
  }

  if (action === "heal") {
    const heal = 16 + monster.aiLevel * 4;
    monster.hp = clamp(monster.hp + heal, 0, monster.maxHp);
    animatePulse("enemy");
    addLog(`${monster.name} 체력 ${heal} 회복.`);
  }

  if (action === "defense") {
    monster.defense = true;
    animatePulse("enemy");
    addLog(`${monster.name} 방어 자세!`);
  }

  if (action === "poisonAttack") {
    player.poisonTurn = 3;
    player.poisonDamage = 5 + monster.aiLevel;
    enemyAttack(Math.floor(monster.attack / 2), `${monster.name}의 독 공격!`);
  }

  if (action === "focus") {
    monster.focus++;
    animatePulse("enemy");
    addLog(`${monster.name}이 힘을 모음!`, true);
  }

  if (player.poisonTurn > 0) {
    player.hp -= player.poisonDamage;
    player.poisonTurn--;
    animateHit("player");
    addLog(`나는 독 피해 ${player.poisonDamage}`);

    if (player.hp <= 0) {
      endGame(false);
      return;
    }
  }

  if (hand.length === 0) {
    hand = drawCards(5);
    addLog("카드가 없어서 새 카드 5장 뽑음.");
  }

  setTurn("player");
  updateUI();
}

function chooseAiAction() {
  const hpRate = monster.hp / monster.maxHp;
  const actions = ["attack", "attack", "strongAttack"];

  if (monster.aiLevel >= 2) actions.push("poisonAttack");
  if (monster.aiLevel >= 3) actions.push("defense");
  if (monster.aiLevel >= 4) actions.push("focus");

  if (hpRate < 0.45) {
    actions.push("heal", "heal", "defense");
  }

  if (monster.focus > 0) {
    return "strongAttack";
  }

  return randomFrom(actions);
}

function enemyAttack(baseDamage, text) {
  let damage = baseDamage;

  if (monster.focus > 0) {
    damage += monster.focus * 10;
    monster.focus = 0;
    text += " 모은 힘 폭발!";
  }

  if (player.shieldRate < 1) {
    damage = Math.floor(damage * player.shieldRate);
    player.shieldRate = 1;
    text += " 방패로 감소!";
  }

  player.hp -= damage;
  animateHit("player");
  addLog(`${text} 내 체력 -${damage}`);
}

function winBattle() {
  monster.hp = 0;

  const gainedScore = Math.floor(monster.score * player.scoreRate);
  player.gold += monster.gold;
  player.score += gainedScore;
  saveWallet();

  addLog(`${monster.name} 처치! 금 +${monster.gold}, 점수 +${gainedScore}`, true);

  $("nextBtn").classList.remove("hidden");
  $("shopBtn").classList.remove("hidden");
  $("drawBtn").classList.add("hidden");

  setTurn("win");
  updateUI();

  if (floor >= monsters.length) {
    setTimeout(() => endGame(true), 700);
  }
}

function endGame(clear) {
  gameEnded = true;
  player.hp = Math.max(0, player.hp);
  saveWallet();

  if (enemyTimer) {
    clearTimeout(enemyTimer);
    enemyTimer = null;
  }

  if (clear) {
    player.score += 700;
    $("endTitle").textContent = "게임 클리어! 🏆";
    $("endResult").textContent =
      `${player.name}님 승리! 점수 ${Math.floor(player.score)} / 금 ${player.gold} / 은 ${player.silver}`;
  } else {
    $("endTitle").textContent = "게임 오버 💀";
    $("endResult").textContent =
      `${player.name}님은 ${floor}층에서 쓰러졌습니다. 점수 ${Math.floor(player.score)}`;
  }

  setTurn("menu");
  showScreen("end");
}

function renderShop() {
  $("shopMoneyText").textContent = `현재 보유: 금 ${player.gold}개 / 은 ${player.silver}개`;

  const area = $("shopArea");
  area.innerHTML = "";

  shopCards.forEach((card) => {
    const box = document.createElement("div");
    box.className = "shop-card";

    box.innerHTML = `
      <div class="shop-emoji">${card.emoji}</div>
      <h3>${card.name}</h3>
      <p>${card.desc}</p>
      <div class="price">금 ${card.price}개</div>
      <button class="main">구매</button>
    `;

    box.querySelector("button").onclick = () => buyCard(card);
    area.appendChild(box);
  });
}

function buyCard(card) {
  if (player.gold < card.price) {
    alert("금이 부족합니다!");
    return;
  }

  player.gold -= card.price;
  deck.push({ ...card });
  saveWallet();

  addLog(`${card.name} 구매!`, true);
  renderShop();

  if (player.maxHp) {
    updateUI();
  }
}

function saveRank() {
  const ranks = JSON.parse(localStorage.getItem("cardDungeonRanks") || "[]");

  ranks.push({
    name: player.name,
    job: player.job || "미선택",
    floor,
    score: Math.floor(player.score || 0),
    gold: player.gold || 0,
    silver: player.silver || 0,
  });

  ranks.sort((a, b) => b.score - a.score);
  localStorage.setItem("cardDungeonRanks", JSON.stringify(ranks.slice(0, 10)));

  renderRanks();
  showScreen("rank");
}

function renderRanks() {
  const ranks = JSON.parse(localStorage.getItem("cardDungeonRanks") || "[]");
  const list = $("rankList");

  list.innerHTML = "";

  if (ranks.length === 0) {
    list.innerHTML = `<div class="log-item">아직 랭킹이 없습니다.</div>`;
    return;
  }

  ranks.forEach((r, i) => {
    const item = document.createElement("div");
    item.className = "rank-item";

    item.innerHTML = `
      <b>${i + 1}등</b>
      <span>${r.name} (${r.job})</span>
      <span>${r.floor}층 / 금 ${r.gold} / 은 ${r.silver}</span>
      <strong>${r.score}점</strong>
    `;

    list.appendChild(item);
  });
}

function restartToMenu() {
  if (enemyTimer) {
    clearTimeout(enemyTimer);
    enemyTimer = null;
  }

  setTurn("menu");
  showScreen("menu");
}

$("startBtn").onclick = startJobSelect;
$("menuShopBtn").onclick = openMenuShop;
$("codeBtn").onclick = openCodeScreen;
$("backFromCodeBtn").onclick = () => showScreen("menu");
$("createMyCodeBtn").onclick = createNewMyCode;
$("copyMyCodeBtn").onclick = copyMyCode;
$("createFriendGiftBtn").onclick = createFriendGiftCode;
$("copyFriendGiftBtn").onclick = copyFriendGiftCode;
$("redeemGiftCodeBtn").onclick = redeemGiftCode;

$("rankBtn").onclick = () => {
  renderRanks();
  showScreen("rank");
};

$("helpBtn").onclick = () => showScreen("help");
$("menuBtn").onclick = restartToMenu;

document.querySelectorAll(".job").forEach((btn) => {
  btn.onclick = () => chooseJob(btn.dataset.job);
});

$("drawBtn").onclick = () => {
  if (gameEnded || monster.hp <= 0) return;

  if (currentTurn !== "player") {
    addLog("상대 턴에는 새로 뽑을 수 없습니다!", true);
    return;
  }

  const paid = paySilver(1);

  if (!paid) {
    alert("은이 부족합니다!");
    addLog("은 부족!", true);
    updateUI();
    return;
  }

  saveWallet();

  hand = drawCards(5);
  addLog("은 1개 사용! 카드 5장 새로 뽑음.");
  updateUI();
};

$("nextBtn").onclick = nextFloor;

$("shopBtn").onclick = () => {
  shopReturnScreen = "battle";
  renderShop();
  showScreen("shop");
};

$("leaveShopBtn").onclick = () => {
  if (shopReturnScreen === "battle") {
    updateUI();
    showScreen("battle");
  } else {
    showScreen("menu");
  }
};

$("saveRankBtn").onclick = saveRank;
$("restartBtn").onclick = restartToMenu;

$("clearRankBtn").onclick = () => {
  if (confirm("랭킹을 모두 지울까요?")) {
    localStorage.removeItem("cardDungeonRanks");
    renderRanks();
  }
};

$("clearLogBtn").onclick = clearLog;

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    restartToMenu();
  }
});

loadWallet();
