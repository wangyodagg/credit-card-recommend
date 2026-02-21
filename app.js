/**
 * 信用卡回饋推薦 App - 核心邏輯
 * Version: MVP 0.1
 */

// ============================================================================
// 1. Mock Data (模擬資料庫：這就是我們初期手動建檔的回饋規則)
// ============================================================================
const creditCards = [
    {
        id: 'c001',
        bank: '國泰世華',
        name: 'CUBE卡',
        baseRate: 0.3,
        period: '即日起至 2026/12/31',
        type: '小樹點',
        rules: [
            {
                plan: '玩數位',
                keywords: ['蝦皮', 'momo', 'PChome', '淘寶', 'Apple', 'Google Play', '網購'],
                rate: 3.0,
                condition: '需切換至【玩數位】權益',
                paymentMethod: '不限',
                paymentReq: ['any', 'linepay', 'jkopay', 'applepay'],
                calc: { type: 'unlimited', baseRate: 0.3, bonusRate: 2.7, note: '※ 超過額度門檻後以 0.3% 計算' },
                details: '指定數位平台、網購最高 3% 小樹點回饋，無金額上限。'
            },
            {
                plan: '集精緻',
                keywords: ['全聯', '家樂福', '新光三越', 'SOGO', '中油', '超商', '超市', '百貨', '加油'],
                rate: 3.0,
                condition: '需切換至【集精緻】權益',
                paymentMethod: '不限',
                paymentReq: ['any', 'linepay', 'jkopay', 'applepay'],
                calc: { type: 'unlimited', baseRate: 0.3, bonusRate: 2.7, note: '※ 超過額度門檻後以 0.3% 計算' },
                details: '指定百貨、超市、餐飲最高 3% 小樹點回饋，無金額上限。'
            },
            {
                plan: '趣旅行',
                keywords: ['高鐵', '台鐵', 'Uber', '台灣大車隊', '長榮', '華航', 'Agoda', '交通', '訂房', '旅遊'],
                rate: 3.0,
                condition: '需切換至【趣旅行】權益',
                paymentMethod: '不限',
                paymentReq: ['any', 'linepay', 'jkopay', 'applepay'],
                calc: { type: 'unlimited', baseRate: 0.3, bonusRate: 2.7, note: '※ 超過額度門檻後以 0.3% 計算' },
                details: '指定交通、飯店、旅遊平台最高 3% 小樹點回饋，無金額上限。'
            }
        ]
    },
    {
        id: 'c002',
        bank: '滙豐銀行',
        name: '匯鑽卡',
        baseRate: 1.0,
        period: '即日起至 2026/06/30',
        type: '現金積點',
        rules: [
            {
                keywords: ['街口支付', '街口'],
                rate: 3.0,
                condition: '每月回饋上限 2,000 元',
                paymentMethod: '限使用街口支付',
                paymentReq: ['jkopay'], // 僅限街口支付
                calc: { type: 'capped', baseRate: 0.0, bonusRate: 3.0, limit: 2000, maxSpend: 66666 },
                details: '※ 注意事項：限綁定街口支付。若帳戶資產滿30萬且累積滿5000點，點數可翻倍折抵(最高6%)。'
            },
            {
                keywords: ['PAYPAL', 'momo', 'Uber Eats', '外送', 'Netflix', 'Spotify', 'YouTube Premium', 'Agoda', 'Booking.com', '影音'],
                rate: 3.0,
                condition: '指定線上通路最高 3%',
                paymentMethod: '線上刷卡',
                paymentReq: ['any', 'linepay', 'jkopay', 'applepay'],
                calc: { type: 'capped', baseRate: 0.0, bonusRate: 3.0, limit: 2000, maxSpend: 66666 },
                details: '※ 注意事項：於指定線上通路消費享滿額加碼。'
            }
        ]
    },
    {
        id: 'c003',
        bank: '星展銀行',
        name: 'eco永續卡',
        baseRate: 1.5,
        period: '即日起至 2026/12/31',
        type: '現金積點',
        rules: [
            {
                keywords: ['日本', '韓國', '新加坡', '美洲', '歐洲', '國外', '海外實體'],
                rate: 5.0,
                condition: '加碼上限 600 點 (可刷金額：NT$15,000)',
                paymentMethod: '海外實體刷卡 (不含第三方支付)',
                paymentReq: ['any', 'applepay'], // 不包含 linepay, jkopay
                calc: { type: 'capped', baseRate: 1.5, bonusRate: 3.5, limit: 600, maxSpend: 15000 },
                details: '※ 限當地實體刷卡或 Apple/Samsung Pay，第三方支付(LINE Pay等)不適用加碼。'
            },
            {
                keywords: ['Gogoro', '星巴克', '星巴克隨行卡', '台灣大車隊', '特斯拉', 'Tesla', '充電', '微風', '威秀'],
                rate: 10.0,
                condition: '加碼上限 300 點 (可刷金額：NT$3,529)',
                paymentMethod: '實體刷卡 或 指定APP',
                paymentReq: ['any', 'linepay', 'applepay', 'jkopay'],
                calc: { type: 'capped', baseRate: 1.5, bonusRate: 8.5, limit: 300, maxSpend: 3529 },
                details: '※ 注意：Gogoro/Tesla等綠能最高10%回饋，由基本1.5% + 加碼8.5%組成。<br>加碼上限每期 300 點。'
            }
        ]
    },
    {
        id: 'c004',
        bank: '滙豐銀行',
        name: 'Live+現金回饋卡',
        baseRate: 0.88,
        period: '即日起至 2026/03/31',
        type: '現金積點',
        rules: [
            {
                keywords: ['餐廳', '餐飲', '百貨', '購物', '娛樂', '影城', '威秀', 'SOGO', '新光三越', '家樂福', '大潤發', '王品', '路易莎', '星巴克', '連鎖餐飲', '主題樂園', '美食'],
                rate: 0, // 動態計算
                isDynamic: true,
                rawBaseBonus: 3.0,
                autoDeductBonus: 1.0,
                limit: 888,
                maxSpend: 29600,
                condition: '三大通路加碼 3%，自動扣繳再加碼 1%',
                paymentMethod: '實體刷卡 或 官方APP綁定',
                paymentReq: ['any', 'applepay'], // 第三方支付(Line/街口)不加碼
                calc: { type: 'dynamic', baseRate: 0.88 },
                details: '※ 此通路享額外 3% 加碼 (上限 888 點)。若有設定自動扣繳可再享 1% (上限200點)。如使用第三方支付(如LINE Pay, 街口)，不再適用加碼。'
            },
            {
                keywords: ['日本', '新加坡', '馬來西亞', '越南', '菲律賓', '印度', '斯里蘭卡', '海外餐飲'],
                rate: 0, // 動態計算
                isDynamic: true,
                rawBaseBonus: 3.0,
                autoDeductBonus: 1.0,
                extraFoodBonus: 1.0,
                limit: 1088,
                maxSpend: 20000,
                condition: '精選國家餐飲最高再加碼 2%',
                paymentMethod: '海外實體刷卡',
                paymentReq: ['any', 'applepay'],
                calc: { type: 'dynamic', baseRate: 0.88 },
                details: '※ 精選 7 國餐飲除享基本 0.88% 外，再享三大通路 3% 加碼與精選國家餐飲 1% 加碼，自動扣繳再多 1%。'
            }
        ]
    }
];

// ============================================================================
// 2. DOM 元素選擇
// ============================================================================
const searchInput = document.getElementById('searchInput');
const cardsContainer = document.getElementById('cardsContainer');
const emptyState = document.getElementById('emptyState');
const resultTitle = document.getElementById('resultTitle');
const tags = document.querySelectorAll('.tag');

// ============================================================================
// 3. 核心搜尋與推薦邏輯
// ============================================================================
function findBestCards(query, paymentFilter = 'any', autoDeductFilter = true) {
    if (!query || query.trim() === '') {
        return { results: [], hasSpecificMatch: false };
    }

    query = query.toLowerCase().trim();
    let results = [];
    let hasSpecificMatch = false;

    // 遍歷所有卡片
    creditCards.forEach(card => {
        let bestMatchForRule = null;
        let highestRate = card.baseRate;
        let matchCondition = '一般消費基本回饋';
        let matchPayment = '不限';

        // 檢查卡片的每一條特殊規則
        card.rules.forEach(rule => {
            // 這個規則的關鍵字是否包含使用者的搜尋詞？
            const isMatch = rule.keywords.some(kw =>
                kw.toLowerCase().includes(query) || query.includes(kw.toLowerCase())
            );

            // 檢查支付方式是否相符
            let isPaymentMatched = true;
            if (paymentFilter !== 'any') {
                isPaymentMatched = rule.paymentReq ? rule.paymentReq.includes(paymentFilter) : true;
            }

            // 動態計算回饋率 (v0.3)
            let currentRate = rule.rate;
            if (rule.isDynamic) {
                currentRate = card.baseRate + rule.rawBaseBonus;
                if (rule.extraFoodBonus) currentRate += rule.extraFoodBonus;
                if (autoDeductFilter) currentRate += rule.autoDeductBonus;
            }

            if (isMatch && isPaymentMatched && currentRate > highestRate) {
                highestRate = currentRate;
                matchCondition = rule.condition;
                matchPayment = rule.paymentMethod;
                bestMatchForRule = rule;

                // 動態調整 rule.rate 給後續渲染和試算用
                if (rule.isDynamic) {
                    bestMatchForRule = { ...rule, rate: currentRate };
                    bestMatchForRule.calc.bonusRate = currentRate - card.baseRate;
                }
            }
        });

        // 如果這張卡片有明確配對到規則並且通過支付篩選
        if (bestMatchForRule) {
            hasSpecificMatch = true;
        }

        // 只要基本回饋大於0，或是有明確配對到的卡片，都放進來比對
        if (bestMatchForRule || highestRate > 0) {
            results.push({
                cardInfo: card,
                matchedRate: highestRate,
                matchedCondition: matchCondition,
                matchedPayment: matchPayment,
                plan: bestMatchForRule?.plan || null,
                isSpecificMatch: !!bestMatchForRule,
                bestMatchForRule: bestMatchForRule // 帶入修改過的動態 rule
            });
        }
    });

    // 依據回饋率從高到低排序
    results.sort((a, b) => b.matchedRate - a.matchedRate);

    // 如果沒有精準配對到任何規則，我們就只保留「所有卡裡最高的一般消費回饋」來推薦
    if (!hasSpecificMatch && results.length > 0) {
        // 找出所有一般消費的最高趴數
        const topBaseRate = results[0].matchedRate;
        // 把低於最高一般消費的卡拿掉，讓無腦刷推薦的畫面乾淨點
        results = results.filter(item => item.matchedRate === topBaseRate);
    }

    return { results, hasSpecificMatch };
}

// ============================================================================
// 4. UI 渲染渲染邏輯
// ============================================================================
function renderResults(searchData, currentQuery) {
    const { results, hasSpecificMatch } = searchData;

    cardsContainer.innerHTML = ''; // 清空現有結果

    if (results.length === 0) {
        if (currentQuery) {
            cardsContainer.classList.add('hidden');
            emptyState.classList.remove('hidden');
            resultTitle.innerHTML = `<span style="font-size: 16px;">目前沒有適合「<span style="color:var(--primary-color)">${currentQuery}</span>」的卡片</span>`;
        } else {
            // 初始狀態：不顯示任何東西
            emptyState.classList.add('hidden');
            resultTitle.textContent = '請輸入消費地點';
        }
        return;
    }

    cardsContainer.classList.remove('hidden');
    emptyState.classList.add('hidden');

    // 動態修改標題，讓使用者知道這次搜尋到底有沒有找到專屬規則
    if (hasSpecificMatch) {
        resultTitle.innerHTML = `<span style="color:var(--primary-color);">「${currentQuery}」</span> 專屬回饋`;
    } else {
        resultTitle.innerHTML = `<span style="font-size: 14px; font-weight: 500; color:var(--text-secondary);">找不到特定通路</span><br>推薦您無腦刷 <span style="color:var(--primary-color);">一般消費</span>`;
    }

    results.forEach((item, index) => {
        const { cardInfo, matchedRate, matchedCondition, matchedPayment, plan, isSpecificMatch } = item;

        // 抓取銀行名稱的第一個字當作 Logo
        const bankInitial = cardInfo.bank.substring(0, 1);

        // 找到 matched rule 裡的詳細資料 (如果是無腦刷可能找不到特定的 rule, 我們先用預設的)
        let matchedRule = cardInfo.rules.find(r => r.rate === matchedRate);
        if (!matchedRule) {
            // 如果是 general 找不到特定的，就給個空預設
            matchedRule = { calc: { type: 'unlimited', baseRate: cardInfo.baseRate, bonusRate: 0, note: '' }, details: '此為一般消費基本回饋。' };
        }

        const cardId = `card-${index}`;

        const cardHTML = `
            <div class="reward-card">
                <div class="card-header">
                    <div class="bank-info">
                        <div class="bank-logo-placeholder">${bankInitial}</div>
                        <div class="bank-name">
                            <h3>${cardInfo.name}</h3>
                            <p>${cardInfo.bank}</p>
                        </div>
                    </div>
                    <div class="reward-rate">
                        <div class="rate-value">${matchedRate.toFixed(1)}%</div>
                        <div class="rate-label">${cardInfo.type}</div>
                    </div>
                </div>
                
                <div class="card-details">
                    <div class="detail-row">
                        <i class="fa-solid fa-mobile-screen-button"></i>
                        <span><strong>支付方式：</strong> ${matchedPayment}</span>
                    </div>
                    ${plan ? `
                    <div class="detail-row">
                        <i class="fa-solid fa-gear"></i>
                        <span><strong>必要動作：</strong> ${plan}權益</span>
                    </div>` : ''}
                    <div class="detail-row">
                        <i class="fa-solid fa-circle-exclamation"></i>
                        <span><strong>注意事項：</strong> ${matchedCondition}</span>
                    </div>
                </div>
                
                <!-- 新增：展開詳細資訊按鈕 -->
                <button class="expand-btn" id="btn-details-${cardId}">
                    看詳細與試算 <i class="fa-solid fa-chevron-down"></i>
                </button>
                
                <!-- 新增：進階資訊與試算區 -->
                <div class="advanced-details" id="details-${cardId}">
                    <div style="margin-top: 12px;"></div>
                    <span class="detail-label-tag">活動期限</span>
                    <p class="detail-text">${cardInfo.period}</p>
                    
                    <span class="detail-label-tag">官網公告細節</span>
                    <p class="detail-text">${matchedRule.details}</p>
                    
                    <div class="calculator-section">
                        <div class="calculator-header">
                            <span class="calculator-title"><i class="fa-solid fa-calculator"></i> 預估回饋試算</span>
                        </div>
                        <div class="calc-input-wrapper">
                            <span class="calc-prefix">$</span>
                            <input type="number" class="calc-input" id="calc-input-${cardId}" placeholder="輸入消費金額" min="0">
                        </div>
                        <div class="calc-result">
                            <div>
                                <div class="calc-result-label">預估可得</div>
                                <div id="calc-warning-${cardId}" class="calc-warning hidden">
                                    <i class="fa-solid fa-triangle-exclamation"></i> 已達加碼上限！
                                </div>
                            </div>
                            <div class="calc-result-value">
                                <span class="calc-points" id="calc-result-${cardId}">0</span>
                                <span class="calc-unit">${cardInfo.type}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        cardsContainer.insertAdjacentHTML('beforeend', cardHTML);

        // 綁定動態事件：展開收合按鈕
        setTimeout(() => {
            const btn = document.getElementById(`btn-details-${cardId}`);
            const detailsDiv = document.getElementById(`details-${cardId}`);
            const calcInput = document.getElementById(`calc-input-${cardId}`);
            const calcResult = document.getElementById(`calc-result-${cardId}`);
            const calcWarning = document.getElementById(`calc-warning-${cardId}`);

            btn.addEventListener('click', () => {
                btn.classList.toggle('active');
                detailsDiv.classList.toggle('open');
            });

            // 綁定動態事件：試算邏輯
            calcInput.addEventListener('input', (e) => {
                const amount = parseInt(e.target.value) || 0;
                let reward = 0;
                let isCapped = false;

                if (matchedRule.calc.type === 'unlimited') {
                    // 無上限計算
                    reward = amount * (matchedRule.calc.baseRate + matchedRule.calc.bonusRate) / 100;
                } else if (matchedRule.calc.type === 'capped') {
                    // 有上限限制計算
                    const baseReward = amount * matchedRule.calc.baseRate / 100;

                    // 加碼回饋部分
                    let bonusReward = amount * matchedRule.calc.bonusRate / 100;
                    if (bonusReward > matchedRule.calc.limit) {
                        bonusReward = matchedRule.calc.limit; // 封頂
                        isCapped = true;
                    }
                    reward = baseReward + bonusReward;
                } else if (matchedRule.calc.type === 'dynamic') {
                    // 動態條件計算
                    const baseReward = amount * matchedRule.calc.baseRate / 100;

                    // 動態計算出來的加碼%數 (matchedRule.calc.bonusRate 會在 findBestCards 被動態賦值)
                    let bonusReward = amount * (matchedRule.calc.bonusRate || 0) / 100;

                    if (bonusReward > matchedRule.limit) {
                        bonusReward = matchedRule.limit; // 封頂 (使用原本 schema 定義的 limit)
                        isCapped = true;
                    }
                    reward = baseReward + bonusReward;
                }

                calcResult.textContent = Math.floor(reward).toLocaleString(); // 信用卡點數通常無條件捨去

                if (isCapped) {
                    calcWarning.classList.remove('hidden');
                } else {
                    calcWarning.classList.add('hidden');
                }
            });
        }, 0);
    });
}

// ============================================================================
// 5. 事件監聽 (Listeners)
// ============================================================================

const paymentMethodSelect = document.getElementById('paymentMethod');
const autoDeductCheckbox = document.getElementById('autoDeduct');

function triggerSearch() {
    const query = searchInput.value;
    const payment = paymentMethodSelect.value;
    const autoDeduct = autoDeductCheckbox.checked;

    const searchData = findBestCards(query, payment, autoDeduct);
    renderResults(searchData, query);
}

// 處理文字搜尋 (加入 debounce 避免每打一個字就搜尋一次)
let searchTimeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);

    // 取消所有標籤的選取狀態
    tags.forEach(t => t.classList.remove('active'));

    searchTimeout = setTimeout(() => {
        triggerSearch();
    }, 300); // 300ms 延遲
});

// 設定改變時重新搜尋
paymentMethodSelect.addEventListener('change', triggerSearch);
autoDeductCheckbox.addEventListener('change', triggerSearch);

// 處理快速標籤點擊
tags.forEach(tag => {
    tag.addEventListener('click', () => {
        // 切換 active 狀態
        tags.forEach(t => t.classList.remove('active'));
        tag.classList.add('active');

        // 將點擊的標籤內容填入搜尋框並觸發搜尋
        const category = tag.getAttribute('data-category');
        searchInput.value = category;

        triggerSearch();
    });
});

// ============================================================================
// 初始化：顯示預設無輸入狀態
// ============================================================================
renderResults({ results: [], hasSpecificMatch: false }, '');
