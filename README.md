# 16S rRNA 腸道微生物體機器學習專題報告網站

本專案為大學「生物醫學資訊（Biomedical Informatics）」課程的期末專題靜態網頁報告，主題為**利用腸道微生物 16S rRNA 定序的 OTU 相對豐度資料，訓練隨機森林（Random Forest）分類模型，區分健康對照組（Healthy Control, `H`）與帕金森氏症患者（Parkinson's Disease, `PAR`）**，並可直接部署至 GitHub Pages 公開展示。

---

## 🎯 我在這個專案做什麼？

1. **真實 16S rRNA 資料分析與前處理（`PAR1.csv`）**
   - **資料來源**：取自公開生醫微生物體基準資料集 [nach00gar/16SMicrobiomeMLFS (`data/PAR1`)](https://github.com/nach00gar/16SMicrobiomeMLFS/tree/main/data)。
   - **資料規格**：Project ID **`PRJEB4927`**、**Samples (Cases, Controls) = `148 (74, 74)`**（74 筆 `PAR` 帕金森氏症病例、74 筆 `H` 健康對照組）、**Features = `10,232`** 個 `denovo*` OTU 特徵、**Imbalance Ratio (`IR`) = `1.00`**，總定序讀取數 **415,131 reads**。
   - 進行 **Total Sum Scaling (TSS)** 相對豐度標準化（%），並以出現率 $\ge 5\%$（至少出現於 8 筆樣本）過濾極端稀疏雜訊，保留 **1,472 個核心 OTU 特徵**。

2. **Random Forest 機器學習建模與評估**
   - 使用 Python（`scikit-learn`）將資料進行 **80% Training / 20% Held-out Testing 分層切分**（訓練集 `n = 118`、測試集 `n = 30`）。
   - 訓練 `RandomForestClassifier(n_estimators=500, max_features=0.05)`，於未見過的測試集達到：
     - **Accuracy**：`70.0%`（21 / 30 正確）
     - **Precision (PAR)**：`75.0%`
     - **Recall / Sensitivity (PAR)**：`60.0%`
     - **Specificity (H)**：`80.0%`
     - **F1-Score**：`66.7%`
     - **AUC-ROC**：`0.804`（5-Fold CV：`0.725 ± 0.113`）
   - 萃取出前 8 大關鍵預測 OTU（如 `denovo30`、`denovo518`、`denovo97`、`denovo39`、`denovo43`、`denovo1291`、`denovo303`、`denovo12`）。

3. **純前端互動式生醫報告網站**
   - 採用 **HTML5 + Tailwind CSS CDN + Chart.js CDN + Vanilla JS** 建構，不需後端伺服器即可運作。
   - 整合 5 大核心章節、多組互動式圖表，以及可在瀏覽器即時推論的 **25 棵決策樹 Random Forest 樣本預測模擬器**。

---

## 📑 網頁 5 大章節導覽

1. **Section 1: Data Collection and Preprocessing（資料蒐集與前處理）**  
   呈現樣本採集 $\rightarrow$ 16S rRNA 定序 $\rightarrow$ QC 與 TSS 標準化流程圖，以及 `PAR1.csv` 資料集統計摘要。
2. **Section 2: OTU Analysis and Abundance Profiling（OTU 分析與豐度視覺化）**  
   以 Chart.js 呈現前 8 大預測 OTU 在 `H` 與 `PAR` 組的平均相對豐度比較（支援 Grouped / 100% Stacked 切換），以及核心優勢 OTU 圓餅圖（可下拉切換 `H` / `PAR` / `Overall`）。
3. **Section 3: Machine Learning Model Development（機器學習模型建置）**  
   說明特徵篩選、80/20 資料切分與 Random Forest 選用依據，並視覺化模型指標卡片、測試集 $2 \times 2$ 混淆矩陣與 Top 8 Gini Feature Importance 排行。
4. **Section 4: Interactive OTU Sample Predictor（互動式樣本預測模擬器）**  
   內建由 `PAR1.csv` 訓練匯出的 **25 棵決策樹集合**，提供前 6 名關鍵 OTU 相對豐度滑桿與 3 筆真實測試集樣本一鍵帶入（`#72` 健康、`#134` 帕金森氏症、`#22` 邊界樣本），即時更新分類結果、信心水準與預測機率圓餅圖。
5. **Section 5: Conclusion and Clinical Application（結論與臨床應用）**  
   總結腸腦軸（Gut–Brain Axis）生物學意義、非侵入式早期篩檢潛力，以及研究限制與未來改進方向（菌種註解、Multi-omics 整合、前驅期縱向追蹤）。

---

## 📁 檔案結構

```text
microbiota-ml-report/
├── index.html      # 報告主頁面（5 大章節、RWD 導覽列、中英輔助切換）
├── styles.css      # 生醫科技風自訂樣式與滑桿視覺設計
├── app.js          # Chart.js 圖表邏輯與 25 棵匯出決策樹推論引擎
├── PAR1.csv        # 16S rRNA OTU 計數資料集（148 樣本 × 10,232 OTUs + label）
└── README.md       # 專案說明文件
```

---

## 🚀 本機預覽與 GitHub Pages 部署

### 本機預覽
在專案資料夾開啟終端機並啟動靜態伺服器：
```bash
python -m http.server 8765
```
接著於瀏覽器開啟 `http://127.0.0.1:8765/index.html` 即可檢視。

### 部署至 GitHub Pages
1. 將本資料夾內容推送至 GitHub Repository（如 `main` 分支根目錄）。
2. 進入 Repository 的 **Settings $\rightarrow$ Pages**。
3. 在 **Source** 選擇 `Deploy from a branch`，分支選 `main`、資料夾選 `/ (root)` 後儲存，即可取得公開報告網址。
