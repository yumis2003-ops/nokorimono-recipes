/**
 * レシピメーカー アプリケーションロジック
 */

document.addEventListener("DOMContentLoaded", () => {
  // 状態管理
  let ingredients = [];

  // DOM要素の取得
  const ingredientInput = document.getElementById("ingredient-input");
  const btnAddTag = document.getElementById("btn-add-tag");
  const ingredientTagsList = document.getElementById("ingredient-tags-list");
  const tagsPlaceholder = document.getElementById("tags-placeholder");
  const btnGenerateRecipe = document.getElementById("btn-generate-recipe");
  const presetBtns = document.querySelectorAll(".preset-btn");

  // タイムライン要素
  const stepThinking = document.getElementById("step-thinking");
  const stepGrep = document.getElementById("step-grep");
  const stepRead = document.getElementById("step-read");
  const stepEdit = document.getElementById("step-edit");
  const stepDone = document.getElementById("step-done");
  const terminalOutput = document.getElementById("terminal-output");

  // レシピ表示要素
  const recipeResultArea = document.getElementById("recipe-result-area");
  const recipeDisplayTitle = document.getElementById("recipe-display-title");
  const recipeCookTime = document.getElementById("recipe-cook-time");
  const recipeIngredientsSummary = document.getElementById("recipe-ingredients-summary");
  const stepText1 = document.getElementById("step-text-1");
  const stepText2 = document.getElementById("step-text-2");
  const stepText3 = document.getElementById("step-text-3");
  const recipeCondiments = document.getElementById("recipe-condiments");
  const recipeAdvice = document.getElementById("recipe-advice");

  // アクションボタン
  const btnCopyRecipe = document.getElementById("btn-copy-recipe");
  const btnReset = document.getElementById("btn-reset");

  // 現在生成されたレシピの保持
  let currentRecipe = null;

  /* ==========================================================================
     食材タグ管理ロジック
     ========================================================================== */

  // タグ表示を更新する
  function updateTagsUI() {
    // プレースホルダーの制御
    if (ingredients.length === 0) {
      tagsPlaceholder.classList.remove("hidden");
      btnGenerateRecipe.disabled = true;
    } else {
      tagsPlaceholder.classList.add("hidden");
      btnGenerateRecipe.disabled = false;
    }

    // 既存のタグ要素をクリア（プレースホルダー以外）
    const existingTags = ingredientTagsList.querySelectorAll(".tag-badge");
    existingTags.forEach(tag => tag.remove());

    // タグを動的に生成して追加
    ingredients.forEach((ingredient, index) => {
      const tagSpan = document.createElement("span");
      tagSpan.className = "tag-badge animate-fade-in";
      tagSpan.innerHTML = `
        ${ingredient}
        <button type="button" class="tag-remove" data-index="${index}" aria-label="${ingredient}を削除">×</button>
      `;

      // 削除ボタンのイベントハンドラ
      tagSpan.querySelector(".tag-remove").addEventListener("click", (e) => {
        const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
        removeIngredient(idx);
      });

      ingredientTagsList.appendChild(tagSpan);
    });
  }

  // 食材を追加する
  function addIngredient(name) {
    const cleanName = name.trim();
    if (!cleanName) return;

    // 重複チェック
    if (!ingredients.includes(cleanName)) {
      ingredients.push(cleanName);
      updateTagsUI();
    }

    ingredientInput.value = "";
    ingredientInput.focus();
  }

  // 食材を削除する
  function removeIngredient(index) {
    ingredients.splice(index, 1);
    updateTagsUI();
  }

  // 入力イベントリスナー
  btnAddTag.addEventListener("click", () => {
    addIngredient(ingredientInput.value);
  });

  ingredientInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient(ingredientInput.value);
    } else if (e.key === ",") {
      e.preventDefault();
      addIngredient(ingredientInput.value);
    }
  });

  // プリセットボタン
  presetBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      const val = e.currentTarget.getAttribute("data-value");
      addIngredient(val);
    });
  });

  /* ==========================================================================
     AIタイムライン & ログ出力シミュレーション
     ========================================================================== */

  // ターミナルにログを出力する
  function logToTerminal(text, type = "info") {
    const line = document.createElement("span");
    line.className = "log-line";
    
    if (type === "success") {
      line.classList.add("text-success");
    } else if (type === "muted") {
      line.classList.add("text-muted");
    }

    line.textContent = `[Agent] ${text}`;
    terminalOutput.appendChild(line);
    
    // 自動スクロール
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  // ターミナルをクリアする
  function clearTerminal() {
    terminalOutput.innerHTML = "";
  }

  // 擬似タイムラインアニメーションを実行する
  function runTimelineAnimation(recipeData) {
    return new Promise((resolve) => {
      clearTerminal();
      recipeResultArea.classList.add("hidden");
      
      // タイムラインを初期化
      const steps = [stepThinking, stepGrep, stepRead, stepEdit, stepDone];
      steps.forEach(step => step.setAttribute("data-status", "idle"));

      // 1. Thinking ステージ
      setTimeout(() => {
        stepThinking.setAttribute("data-status", "active");
        logToTerminal(`レシピ考案タスクを開始しました。`, "info");
        logToTerminal(`入力食材をロード中: ${ingredients.join(", ")}`, "muted");
      }, 0);

      // 2. Grepping ステージ
      setTimeout(() => {
        stepThinking.setAttribute("data-status", "done");
        stepGrep.setAttribute("data-status", "active");
        logToTerminal(`データベースから最適な調理パターンの抽出を試みています...`, "info");
        
        if (recipeData.matchedPreset) {
          logToTerminal(`定番の組み合わせを探知しました: "${recipeData.title}" のマッチングに成功。`, "success");
        } else {
          logToTerminal(`該当するプリセットがありません。汎用レシピモデルを適用します。`, "info");
          logToTerminal(`決定された調理法: ${recipeData.title.includes("ソテー") ? "ソテー（炒め）" : recipeData.title.includes("煮") ? "煮込み" : "ナムル"}`, "success");
        }
      }, 1200);

      // 3. Reading ステージ
      setTimeout(() => {
        stepGrep.setAttribute("data-status", "done");
        stepRead.setAttribute("data-status", "active");
        logToTerminal(`材料と調味料の比率計算モデルを読み込み中...`, "info");
        logToTerminal(`推定調理時間を算出: ${recipeData.time}`, "muted");
        logToTerminal(`必要調味料の定義完了: ${recipeData.condiments.length}件`, "success");
      }, 2600);

      // 4. Editing ステージ
      setTimeout(() => {
        stepRead.setAttribute("data-status", "done");
        stepEdit.setAttribute("data-status", "active");
        logToTerminal(`3ステップの構成を作成しています...`, "info");
        logToTerminal(`Step 1: ${recipeData.steps[0].title} を書き出し中...`, "muted");
        logToTerminal(`Step 2: ${recipeData.steps[1].title} を書き出し中...`, "muted");
        logToTerminal(`Step 3: ${recipeData.steps[2].title} を書き出し中...`, "muted");
      }, 4000);

      // 5. Done ステージ
      setTimeout(() => {
        stepEdit.setAttribute("data-status", "done");
        stepDone.setAttribute("data-status", "active");
        logToTerminal(`すべての工程を最適化し、レシピの書き出しが完了しました。`, "success");
        logToTerminal(`出力結果: ${recipeData.title}`, "success");
        
        // 完了状態にする
        setTimeout(() => {
          stepDone.setAttribute("data-status", "done");
          resolve();
        }, 500);
      }, 5500);
    });
  }

  /* ==========================================================================
     レシピ生成と表示
     ========================================================================== */

  // レシピを画面に反映する
  function renderRecipe(recipe) {
    recipeDisplayTitle.textContent = recipe.title;
    recipeCookTime.textContent = `⏱️ 調理時間: ${recipe.time}`;
    recipeIngredientsSummary.textContent = `🍳 主な食材: ${recipe.ingredients}`;
    
    // ステップ
    stepText1.textContent = recipe.steps[0].text;
    const stepTitleElem1 = stepText1.previousElementSibling || document.createElement("h5");
    stepTitleElem1.className = "step-title";
    stepTitleElem1.textContent = recipe.steps[0].title;
    
    stepText2.textContent = recipe.steps[1].text;
    const stepTitleElem2 = stepText2.previousElementSibling || document.createElement("h5");
    stepTitleElem2.className = "step-title";
    stepTitleElem2.textContent = recipe.steps[1].title;

    stepText3.textContent = recipe.steps[2].text;
    const stepTitleElem3 = stepText3.previousElementSibling || document.createElement("h5");
    stepTitleElem3.className = "step-title";
    stepTitleElem3.textContent = recipe.steps[2].title;

    // 調味料リスト
    recipeCondiments.innerHTML = "";
    recipe.condiments.forEach(condiment => {
      const li = document.createElement("li");
      li.textContent = condiment;
      recipeCondiments.appendChild(li);
    });

    // アドバイス
    recipeAdvice.textContent = recipe.advice;

    // 表示にする
    recipeResultArea.classList.remove("hidden");
    
    // 結果エリアまでスムーズスクロール
    recipeResultArea.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // 生成ボタンクリック
  btnGenerateRecipe.addEventListener("click", async () => {
    if (ingredients.length === 0) return;

    // ボタンを一時無効化
    btnGenerateRecipe.disabled = true;
    btnGenerateRecipe.textContent = "生成プロセス実行中...";

    // エンジンを呼び出してレシピデータを取得
    currentRecipe = window.RecipeEngine.generate(ingredients);

    if (currentRecipe) {
      // タイムラインアニメーションを実行
      await runTimelineAnimation(currentRecipe);
      
      // レシピを描画
      renderRecipe(currentRecipe);
    }

    // ボタンを元に戻す
    btnGenerateRecipe.disabled = false;
    btnGenerateRecipe.textContent = "3ステップレシピを生成する";
  });

  /* ==========================================================================
     その他ユーティリティ (コピー・リセット)
     ========================================================================== */

  // クリップボードコピー
  btnCopyRecipe.addEventListener("click", () => {
    if (!currentRecipe) return;

    // テキストの整形
    let stepsText = "";
    currentRecipe.steps.forEach((step, index) => {
      stepsText += `${index + 1}. 【${step.title}】\n   ${step.text}\n\n`;
    });

    let condimentsText = "";
    currentRecipe.condiments.forEach(condiment => {
      condimentsText += `・ ${condiment}\n`;
    });

    const copyContent = `🍳 【AIレシピ】${currentRecipe.title} (調理時間: ${currentRecipe.time})
━━━━━━━━━━━━━━━━━━━━━━━━━━━
■ 主な食材:
${currentRecipe.ingredients}

■ 必要な調味料・分量:
${condimentsText}
■ 調理手順 (3ステップ):
${stepsText}■ シェフのアドバイス:
${currentRecipe.advice}
━━━━━━━━━━━━━━━━━━━━━━━━━━━
NOKORIMONO RECIPES - 残り物を美味しく、無駄なく。`;

    // コピー処理
    navigator.clipboard.writeText(copyContent).then(() => {
      const originalText = btnCopyRecipe.textContent;
      btnCopyRecipe.textContent = "✓ コピーが完了しました！";
      
      setTimeout(() => {
        btnCopyRecipe.textContent = originalText;
      }, 2000);
    }).catch(err => {
      console.error("コピーに失敗しました:", err);
      alert("クリップボードへのコピーに失敗しました。お手数ですが、テキストを選択してコピーしてください。");
    });
  });

  // リセットボタン
  btnReset.addEventListener("click", () => {
    // 状態クリア
    ingredients = [];
    currentRecipe = null;
    updateTagsUI();
    
    // 画面非表示化
    recipeResultArea.classList.add("hidden");
    
    // ターミナルリセット
    clearTerminal();
    logToTerminal("システムを初期化しました。新しい食材を追加してください。", "muted");
    
    const steps = [stepThinking, stepGrep, stepRead, stepEdit, stepDone];
    steps.forEach(step => step.setAttribute("data-status", "idle"));

    // 上部に戻すスクロール
    document.getElementById("generator").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // 初期化時のUI反映
  updateTagsUI();
});
