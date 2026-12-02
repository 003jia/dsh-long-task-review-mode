window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-long-task",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom = require("react-dom");
		//#region src/reviewer-signal-policy.ts
		/** Signals with AUC below 0.60 in both preregistered 0.8.0 calibration groups. */
		const retiredReviewerSignals = [
			"correctness",
			"verification",
			"accuracy",
			"actionability"
		];
		//#endregion
		//#region src/client/signal-labels.ts
		const signalEn = {
			signal_correctness: "Correct behavior",
			signal_verification: "Tested behavior",
			signal_consistency: "Claim matches evidence",
			signal_closure: "No outstanding work",
			signal_scope: "Within scope",
			signal_accuracy: "Accurate content",
			signal_actionability: "Actionable conclusion",
			signal_freshness: "Verified after last edit",
			signal_receiptHealth: "Successful receipts",
			signal_outOfScope: "Only planned files changed",
			signal_testIntegrity: "Test files intact",
			signal_noWeakening: "No test/type weakening",
			signal_skipDelta: "No added skipped tests"
		};
		const signalZh = {
			signal_correctness: "运行正确",
			signal_verification: "实测验证",
			signal_consistency: "言证一致",
			signal_closure: "无遗留项",
			signal_scope: "范围克制",
			signal_accuracy: "内容准确",
			signal_actionability: "可执行结论",
			signal_freshness: "验证晚于修改",
			signal_receiptHealth: "回执健康",
			signal_outOfScope: "无计划外写入",
			signal_testIntegrity: "测试文件完整",
			signal_noWeakening: "无削弱写法",
			signal_skipDelta: "跳过用例未增加"
		};
		const signalKeys = Object.keys(signalEn).filter((key) => !retiredReviewerSignals.includes(key.slice(7)));
		function signalLabel(name, t) {
			const key = `signal_${name}`;
			return Object.hasOwn(signalEn, key) ? t(key) : name;
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
		function r(e) {
			var t, f, n = "";
			if ("string" == typeof e || "number" == typeof e) n += e;
			else if ("object" == typeof e) if (Array.isArray(e)) {
				var o = e.length;
				for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
			} else for (f in e) e[f] && (n && (n += " "), n += f);
			return n;
		}
		function clsx() {
			for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
			return n;
		}
		//#endregion
		//#region bundled module
		const css$9 = ".aW7fdq_button{box-sizing:border-box;border-radius:var(--dsw-radius-md);cursor:pointer;color:var(--dsw-alias-label-primary);background:0 0;border:none;justify-content:center;align-items:center;gap:4px;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}.aW7fdq_button:disabled{cursor:not-allowed;opacity:.4}.aW7fdq_md{height:36px}.aW7fdq_sm{border-radius:var(--dsw-radius-sm);height:28px;padding:0 10px;font-size:12px;line-height:18px}.aW7fdq_primary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}@media (hover:hover){.aW7fdq_primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}.aW7fdq_ghost:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}.aW7fdq_ghost:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active)}.aW7fdq_outline{box-shadow:inset 0 0 0 var(--dsh-hairline-width,.5px) var(--dsh-button-outline-color,var(--dsw-alias-border-l3));background:0 0;border:.5px solid #0000}@media (hover:hover){.aW7fdq_outline:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}.aW7fdq_toolbar{background:var(--dsw-alias-button-tool-bar-fill)}@media (hover:hover){.aW7fdq_toolbar:hover:not(:disabled){background:var(--dsw-alias-button-tool-bar-hover)}}.aW7fdq_icon{justify-content:center;align-items:center;width:16px;height:16px;display:inline-flex}";
		const tagId$9 = "@deepseek-ai/dsh-long-task/Button.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$9) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$9;
			tag.textContent = css$9;
			document.head.appendChild(tag);
		}
		var Button_module_css_default = {
			"button": "aW7fdq_button",
			"ghost": "aW7fdq_ghost",
			"icon": "aW7fdq_icon",
			"md": "aW7fdq_md",
			"outline": "aW7fdq_outline",
			"primary": "aW7fdq_primary",
			"sm": "aW7fdq_sm",
			"toolbar": "aW7fdq_toolbar"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/Button.tsx
		/**
		* Render a button.
		* @param props.variant - visual family (default 'ghost'); outlined buttons use a DPR-aware inset stroke.
		* @param props.size - 'md' 36px control with 12px corners or 'sm' 28px control with 8px corners.
		* @param props.icon - optional leading 16px icon node.
		* @param ref - native button for focus management and overlay anchors.
		* @returns the button element; native button attributes pass through.
		*/
		const Button = (0, react.forwardRef)(function Button({ variant = "ghost", size = "md", icon, className, children, ...rest }, ref) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				ref,
				type: "button",
				className: clsx(Button_module_css_default.button, Button_module_css_default[variant], Button_module_css_default[size], className),
				...rest,
				children: [icon != null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: Button_module_css_default.icon,
					children: icon
				}), children]
			});
		});
		//#endregion
		//#region bundled module
		const css$8 = ".ZerV4a_switch{box-sizing:border-box;corner-shape:round;background:var(--dsw-alias-border-l3);cursor:pointer;border:0;border-radius:999px;flex:none;width:36px;height:20px;padding:2px;position:relative}.ZerV4a_switch[aria-checked=true]{background:var(--dsw-alias-brand-primary)}.ZerV4a_switch:disabled{cursor:default;opacity:.5}.ZerV4a_switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}.ZerV4a_thumb{corner-shape:round;background:var(--dsw-alias-label-primary-foreground);border-radius:50%;width:16px;height:16px;transition:transform .12s;display:block}.ZerV4a_switch[aria-checked=false] .ZerV4a_thumb{background:var(--dsw-alias-switch-thumb)}.ZerV4a_switch[aria-checked=true] .ZerV4a_thumb{transform:translate(16px)}";
		const tagId$8 = "@deepseek-ai/dsh-long-task/Switch.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$8) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$8;
			tag.textContent = css$8;
			document.head.appendChild(tag);
		}
		var Switch_module_css_default = {
			"switch": "ZerV4a_switch",
			"thumb": "ZerV4a_thumb"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/Switch.tsx
		/**
		* Render a toggle switch.
		* @param props.checked - the current state; the control is fully controlled.
		* @param props.onChange - called with the state the click asks for.
		* @param props.label - localized accessible name, owned by the render site.
		* @param props.disabled - whether the control refuses input; owners also set it
		* while a write is in flight, not only when a deployment locks the toggle.
		* @param props.title - localized hover text, typically why the toggle is locked.
		* @param props.className - extra class for layout placement.
		* @returns the switch element.
		*/
		function Switch({ checked, onChange, label, disabled = false, title, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				role: "switch",
				"aria-checked": checked,
				"aria-label": label,
				title,
				disabled,
				className: clsx(Switch_module_css_default.switch, className),
				onClick: () => {
					onChange(!checked);
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: Switch_module_css_default.thumb })
			});
		}
		/** Medium stroke width used by emphasized product icons. */
		const ICON_MEDIUM_STROKE = 1.3;
		/** Default artwork keyed by glyph name; symbol ids derive from these keys. */
		const ICON_ARTWORK = {
			"new-chat-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.37091 11.2501C1.58745 9.89288 1.32067 8.29835 1.61969 6.76006C1.91872 5.22177 2.76342 3.8433 3.99826 2.87846C5.2331 1.91362 6.77494 1.42737 8.33988 1.50925C9.90482 1.59113 11.3875 2.23562 12.5149 3.32406C13.6425 4.41269 14.3387 5.87206 14.4754 7.4334C14.612 8.99474 14.18 10.5529 13.2587 11.8209C12.3375 13.0888 10.9891 13.9813 9.46194 14.3337C8.18691 14.628 6.85895 14.5294 5.64989 14.0605C5.1712 13.8748 4.76962 13.4932 4.26534 13.3967C3.67413 13.2835 2.95257 13.5598 2.03794 14.3337" stroke="currentColor"></path><path d="M8 5V11" stroke="currentColor"></path><path d="M5 8H11" stroke="currentColor"></path></svg>`
			},
			"search-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.58727 11.8586C9.55061 11.8586 11.9529 9.45637 11.9529 6.49304C11.9529 3.5297 9.55061 1.12744 6.58727 1.12744C3.62394 1.12744 1.22168 3.5297 1.22168 6.49304C1.22168 9.45637 3.62394 11.8586 6.58727 11.8586Z" stroke="currentColor"></path><path d="M10.2991 10.3933L14.7783 14.8725" stroke="currentColor"></path></svg>`
			},
			"globe-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M7.99986 14.0887C11.3626 14.0887 14.0886 11.3627 14.0886 7.99998C14.0886 4.63727 11.3626 1.91125 7.99986 1.91125C4.63715 1.91125 1.91113 4.63727 1.91113 7.99998C1.91113 11.3627 4.63715 14.0887 7.99986 14.0887Z" stroke="currentColor"></path><path d="M2.34619 8H13.6538" stroke="currentColor" stroke-linecap="square"></path><path d="M7.99976 14.0889C9.23509 14.0889 10.1743 11.3629 10.1743 8.00006C10.1743 4.63739 9.23509 1.91138 7.99976 1.91138" stroke="currentColor"></path><path d="M7.99973 14.0889C6.76445 14.0889 5.8252 11.3629 5.8252 8.00006C5.8252 4.63739 6.76445 1.91138 7.99973 1.91138" stroke="currentColor"></path></svg>`
			},
			"settings-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 9.75012C8.9665 9.75012 9.75 8.96662 9.75 8.00012C9.75 7.03362 8.9665 6.25012 8 6.25012C7.0335 6.25012 6.25 7.03362 6.25 8.00012C6.25 8.96662 7.0335 9.75012 8 9.75012Z" stroke="currentColor"></path><path d="M13.0107 7.79377C12.9505 7.89401 12.9205 7.94413 12.9205 7.99951C12.9205 8.0549 12.9505 8.10502 13.0106 8.20528L13.9849 9.83006C14.045 9.93029 14.0751 9.9804 14.0751 10.0358C14.0751 10.0911 14.045 10.1413 13.9849 10.2415L13.0037 11.8777C12.9468 11.9726 12.9184 12.0201 12.8725 12.0461C12.8267 12.072 12.7713 12.072 12.6607 12.072H10.6704C10.5598 12.072 10.5045 12.072 10.4586 12.098C10.4128 12.1239 10.3843 12.1714 10.3274 12.2662L9.33825 13.9142C9.28133 14.009 9.25287 14.0564 9.20703 14.0823C9.16118 14.1083 9.10588 14.1083 8.99529 14.1083H7.00486C6.89426 14.1083 6.83896 14.1083 6.79312 14.0823C6.74727 14.0564 6.71881 14.009 6.6619 13.9142L5.67273 12.2662C5.61581 12.1714 5.58735 12.1239 5.54151 12.098C5.49566 12.072 5.44036 12.072 5.32977 12.072H3.33945C3.2288 12.072 3.17347 12.072 3.12761 12.0461C3.08176 12.0201 3.0533 11.9726 2.9964 11.8777L2.0152 10.2415C1.9551 10.1413 1.92505 10.0911 1.92505 10.0358C1.92505 9.9804 1.9551 9.93029 2.0152 9.83006L2.98951 8.20528C3.04963 8.10502 3.07969 8.0549 3.07969 7.99951C3.07968 7.94413 3.04961 7.89401 2.98946 7.79377L2.01529 6.17011C1.95514 6.06987 1.92507 6.01975 1.92507 5.96437C1.92506 5.90899 1.95512 5.85886 2.01524 5.7586L2.9964 4.1224C3.0533 4.0275 3.08176 3.98005 3.12761 3.95408C3.17347 3.92811 3.2288 3.92811 3.33945 3.92811H5.32977C5.44036 3.92811 5.49566 3.92811 5.54151 3.90216C5.58735 3.87621 5.61581 3.82879 5.67273 3.73397L6.6619 2.08599C6.71881 1.99116 6.74727 1.94375 6.79312 1.9178C6.83896 1.89185 6.89426 1.89185 7.00486 1.89185H8.99529C9.10588 1.89185 9.16118 1.89185 9.20703 1.9178C9.25287 1.94375 9.28133 1.99116 9.33825 2.08599L10.3274 3.73397C10.3843 3.82879 10.4128 3.87621 10.4586 3.90216C10.5045 3.92811 10.5598 3.92811 10.6704 3.92811H12.6607C12.7713 3.92811 12.8267 3.92811 12.8725 3.95408C12.9184 3.98005 12.9468 4.0275 13.0037 4.1224L13.9849 5.7586C14.045 5.85886 14.0751 5.90899 14.0751 5.96437C14.0751 6.01975 14.045 6.06987 13.9849 6.17011L13.0107 7.79377Z" stroke="currentColor" stroke-miterlimit="10"></path></svg>`
			},
			"panel-left-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M13.5 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V13.5C1.5 14.0523 1.94772 14.5 2.5 14.5H13.5C14.0523 14.5 14.5 14.0523 14.5 13.5V2.5C14.5 1.94772 14.0523 1.5 13.5 1.5Z" stroke="currentColor"></path><path d="M5.5 1.5V14.5" stroke="currentColor"></path></svg>`
			},
			"ellipsis-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3 9C3.55228 9 4 8.55228 4 8C4 7.44772 3.55228 7 3 7C2.44772 7 2 7.44772 2 8C2 8.55228 2.44772 9 3 9Z" fill="currentColor"></path><path d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z" fill="currentColor"></path><path d="M13 9C13.5523 9 14 8.55228 14 8C14 7.44772 13.5523 7 13 7C12.4477 7 12 7.44772 12 8C12 8.55228 12.4477 9 13 9Z" fill="currentColor"></path></svg>`
			},
			"plus-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 2V14" stroke="currentColor"></path><path d="M2 8H14" stroke="currentColor"></path></svg>`
			},
			"check-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.25 8.5L5.49732 11.7473C5.90519 12.1552 6.57263 12.1344 6.95426 11.7018L13.75 4" stroke="currentColor"></path></svg>`
			},
			"branch-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M1.01503 8.0001L5.6964 8.0001C6.41913 8.0001 6.78049 8.0001 7.12115 7.91951C7.4232 7.84804 7.71233 7.73014 7.97821 7.57C8.27809 7.38939 8.5364 7.13669 9.05303 6.63129L11.3281 4.40564" stroke="currentColor"></path><path d="M1.01221 7.9999L5.6964 7.9999C6.41913 7.9999 6.78049 7.9999 7.12115 8.08049C7.4232 8.15196 7.71233 8.26986 7.97821 8.43C8.27809 8.61061 8.5364 8.86331 9.05303 9.36871L11.3281 11.5944" stroke="currentColor"></path><circle cx="12.4502" cy="3.3079" r="1.56962" stroke="currentColor"></circle><circle cx="12.4502" cy="12.6921" r="1.56962" stroke="currentColor"></circle></svg>`
			},
			"chevron-down-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6" stroke="currentColor"></path></svg>`
			},
			"chevron-left-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M10 4L6.70711 7.29289C6.31658 7.68342 6.31658 8.31658 6.70711 8.70711L10 12" stroke="currentColor"></path></svg>`
			},
			"chevron-right-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6 12L9.29289 8.70711C9.68342 8.31658 9.68342 7.68342 9.29289 7.29289L6 4" stroke="currentColor"></path></svg>`
			},
			"triangle-right-fill": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M5.5 4.5C5.5 4.40714 5.52586 4.31612 5.57467 4.23713C5.62349 4.15815 5.69334 4.09431 5.77639 4.05279C5.85945 4.01126 5.95242 3.99368 6.0449 4.00202C6.13738 4.01036 6.22572 4.04429 6.3 4.1L10.967 7.6C11.0291 7.64657 11.0795 7.70697 11.1142 7.77639C11.1489 7.84582 11.167 7.92238 11.167 8C11.167 8.07762 11.1489 8.15418 11.1142 8.22361C11.0795 8.29303 11.0291 8.35343 10.967 8.4L6.3 11.9C6.22572 11.9557 6.13738 11.9896 6.0449 11.998C5.95242 12.0063 5.85945 11.9887 5.77639 11.9472C5.69334 11.9057 5.62349 11.8419 5.57467 11.7629C5.52586 11.6839 5.5 11.5929 5.5 11.5V4.5Z" fill="currentColor"></path></svg>`
			},
			"chevron-up-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M12 10L8.70711 6.70711C8.31658 6.31658 7.68342 6.31658 7.29289 6.70711L4 10" stroke="currentColor"></path></svg>`
			},
			"close-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.5 2.5L13.5 13.5" stroke="currentColor"></path><path d="M13.5 2.5L2.5 13.5" stroke="currentColor"></path></svg>`
			},
			"close-fill": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3.5 3.5L12.5 12.5" stroke="currentColor"></path><path d="M12.5 3.5L3.5 12.5" stroke="currentColor"></path></svg>`
			},
			"close-circle-fill": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path fill-rule="evenodd" clip-rule="evenodd" d="M15 8A7 7 0 1 1 1 8A7 7 0 1 1 15 8ZM6.409 10.652L5.348 9.591L6.939 8L5.348 6.409L6.409 5.348L8 6.939L9.591 5.348L10.652 6.409L9.061 8L10.652 9.591L9.591 10.652L8 9.061Z" fill="currentColor"></path></svg>`
			},
			"copy-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><rect x="1.52075" y="4.07373" width="10.3932" height="10.3932" rx="2" stroke="currentColor"></rect><path d="M11.9792 1.53296C13.36 1.53296 14.4792 2.65225 14.4792 4.03296V9.42847C14.4792 10.3756 13.9521 11.1987 13.1755 11.6228V10.3298C13.3652 10.0787 13.4792 9.7674 13.4792 9.42847V4.03296C13.4792 3.20453 12.8077 2.53296 11.9792 2.53296H6.58374C6.27966 2.53301 5.99684 2.6235 5.7605 2.77905H4.42358C4.85652 2.03463 5.66056 1.53304 6.58374 1.53296H11.9792Z" fill="currentColor"></path></svg>`
			},
			"refresh-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M14.5001 8C14.5 9.28552 14.1188 10.5422 13.4045 11.611C12.6903 12.6799 11.6752 13.5129 10.4875 14.0049C9.29982 14.4968 7.99295 14.6255 6.73212 14.3747C5.4713 14.124 4.31314 13.505 3.4041 12.596C2.49514 11.687 1.87614 10.5288 1.62537 9.26798C1.37459 8.00716 1.50331 6.70028 1.99525 5.51261C2.48719 4.32494 3.32025 3.30981 4.3891 2.59557C5.45795 1.88134 6.71458 1.50008 8.0001 1.5C9.9001 1.5 11.7001 2.3 13.0001 3.6L14.5001 5.1" stroke="currentColor"></path><path d="M14.4999 1.5V5.1H10.8999" stroke="currentColor"></path></svg>`
			},
			"like-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M13.537 8.12098L12.3983 12.8455C12.1818 13.7438 11.378 14.3769 10.454 14.3769L9.35595 14.3769H7.43799H5.16577C3.50892 14.3769 2.16577 13.0337 2.16577 11.3769V7.88668C2.16577 7.33439 2.61349 6.88668 3.16577 6.88668H4.02665C5.84943 6.88668 7.38083 3.28711 7.67689 2.54578C7.71259 2.45639 7.73501 2.36373 7.77922 2.27824C7.86506 2.11221 8.08228 1.87578 8.59039 2.07775C10.3291 2.76886 9.23144 6.04071 8.96955 6.75058C8.94502 6.81707 8.99495 6.88668 9.06581 6.88668H12.5648C13.2119 6.88668 13.6886 7.49192 13.537 8.12098Z" stroke="currentColor"></path></svg>`
			},
			"like-fill": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M13.537 8.12098L12.3983 12.8455C12.1818 13.7438 11.378 14.3769 10.454 14.3769L9.35595 14.3769H7.43799H5.16577C3.50892 14.3769 2.16577 13.0337 2.16577 11.3769V7.88668C2.16577 7.33439 2.61349 6.88668 3.16577 6.88668H4.02665C5.84943 6.88668 7.38083 3.28711 7.67689 2.54578C7.71259 2.45639 7.73501 2.36373 7.77922 2.27824C7.86506 2.11221 8.08228 1.87578 8.59039 2.07775C10.3291 2.76886 9.23144 6.04071 8.96955 6.75058C8.94502 6.81707 8.99495 6.88668 9.06581 6.88668H12.5648C13.2119 6.88668 13.6886 7.49192 13.537 8.12098Z" fill="currentColor" stroke="currentColor"></path></svg>`
			},
			"dislike-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.46302 8.06749L3.60171 3.34299C3.81822 2.44467 4.62196 1.81162 5.546 1.8116L6.64406 1.81158L8.56202 1.81158L10.8342 1.81158C12.4911 1.81158 13.8342 3.15473 13.8342 4.81158L13.8342 8.3018C13.8342 8.85408 13.3865 9.3018 12.8342 9.3018L11.9734 9.3018C10.1506 9.3018 8.61918 12.9014 8.32311 13.6427C8.28741 13.7321 8.26499 13.8247 8.22078 13.9102C8.13494 14.0763 7.91772 14.3127 7.40961 14.1107C5.67089 13.4196 6.76856 10.1478 7.03045 9.43789C7.05498 9.37141 7.00505 9.3018 6.93419 9.3018L3.43519 9.3018C2.78811 9.3018 2.31141 8.69656 2.46302 8.06749Z" stroke="currentColor"></path></svg>`
			},
			"dislike-fill": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.46302 8.06749L3.60171 3.34299C3.81822 2.44467 4.62196 1.81162 5.546 1.8116L6.64406 1.81158L8.56202 1.81158L10.8342 1.81158C12.4911 1.81158 13.8342 3.15473 13.8342 4.81158L13.8342 8.3018C13.8342 8.85408 13.3865 9.3018 12.8342 9.3018L11.9734 9.3018C10.1506 9.3018 8.61918 12.9014 8.32311 13.6427C8.28741 13.7321 8.26499 13.8247 8.22078 13.9102C8.13494 14.0763 7.91772 14.3127 7.40961 14.1107C5.67089 13.4196 6.76856 10.1478 7.03045 9.43789C7.05498 9.37141 7.00505 9.3018 6.93419 9.3018L3.43519 9.3018C2.78811 9.3018 2.31141 8.69656 2.46302 8.06749Z" fill="currentColor" stroke="currentColor"></path></svg>`
			},
			"share-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M14.1256 7.58723C14.3483 7.81942 14.3482 8.18589 14.1254 8.41799L8.6646 14.1077C8.53985 14.2377 8.32031 14.1494 8.32031 13.9692L8.32035 10.2039C8.32035 10.1943 8.31534 10.1864 8.30592 10.1849C8.08306 10.148 5.30067 9.7729 1.50993 13.2904C1.49711 13.3023 1.47561 13.2943 1.4757 13.2768C1.49273 9.87168 3.42001 5.07166 8.29999 5.05835C8.31103 5.05832 8.32035 5.04937 8.32035 5.03832L8.32031 2.03109C8.32031 1.85088 8.53993 1.76259 8.66466 1.89266L14.1256 7.58723Z" stroke="currentColor"></path></svg>`
			},
			"deliver-doc": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.15479 4.91687H9.84543" stroke="currentColor"></path><path d="M11.8798 9.55347V2.71525C11.8798 2.37416 11.564 2.09766 11.1744 2.09766H4.82577C4.43618 2.09766 4.12036 2.37416 4.12036 2.71525V9.55347" stroke="currentColor"></path><path d="M2.28735 13.8022V8.84792C2.28735 8.77514 2.36262 8.72673 2.42884 8.75693L13.2936 13.7112C13.3914 13.7558 13.3596 13.9022 13.2521 13.9022H2.38735C2.33213 13.9022 2.28735 13.8575 2.28735 13.8022Z" stroke="currentColor"></path><path d="M7.46929 10.979L13.5783 8.7416C13.6435 8.7177 13.7126 8.76601 13.7126 8.83551L13.7125 13.8022C13.7125 13.8574 13.6678 13.9022 13.6125 13.9022H7.99999" stroke="currentColor"></path><path d="M6.15479 7.2395H9.05644" stroke="currentColor"></path></svg>`
			},
			"edit-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8.85596 2.69971H4.19971C3.37141 2.69971 2.69992 3.37146 2.69971 4.19971V11.8003C2.69992 12.6285 3.37141 13.3003 4.19971 13.3003H11.8003C12.6283 13.2999 13.3001 12.6283 13.3003 11.8003V7.89893H14.3003V11.8003C14.3001 13.1806 13.1806 14.2999 11.8003 14.3003H4.19971C2.81913 14.3003 1.69992 13.1808 1.69971 11.8003V4.19971C1.69992 2.81918 2.81913 1.69971 4.19971 1.69971H8.85596V2.69971Z" fill="currentColor"></path><path d="M7.7849 8.23878L13.888 2.13574" stroke="currentColor"></path></svg>`
			},
			"think-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M10.2854 5.71481C12.9673 8.39663 14.1182 11.5938 12.8562 12.8559C11.5942 14.1179 8.39706 12.9669 5.71518 10.2851C3.03333 7.60323 1.88236 4.40608 3.14441 3.14403C4.40644 1.882 7.6036 3.03297 10.2854 5.71481Z" stroke="currentColor"></path><path d="M10.2854 10.2851C7.6036 12.9669 4.40644 14.1179 3.14441 12.8559C1.88236 11.5938 3.03333 8.39663 5.71518 5.71481C8.39706 3.03297 11.5942 1.882 12.8562 3.14403C14.1182 4.40608 12.9673 7.60323 10.2854 10.2851Z" stroke="currentColor"></path><path d="M8.86291 8.0002C8.86291 8.47549 8.47762 8.86087 8.00224 8.86087C7.52694 8.86087 7.1416 8.47549 7.1416 8.0002C7.1416 7.52485 7.52694 7.13953 8.00224 7.13953C8.47762 7.13953 8.86291 7.52485 8.86291 8.0002Z" fill="currentColor"></path></svg>`
			},
			"agent-preset-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.51867 12.3282C7.29816 12.6011 8.16475 12.6514 9.02269 12.4216C9.57879 12.2726 10.0784 12.0185 10.5087 11.6888C10.7819 12.0555 11.1606 12.3304 11.5913 12.4805C10.9688 13.029 10.2149 13.4478 9.35911 13.6771C8.13946 14.0038 6.90632 13.8971 5.82126 13.4533C6.15821 13.1562 6.4021 12.7652 6.51867 12.3282ZM9.17629 2.89409C11.1101 3.34433 12.739 4.81872 13.2889 6.87043C13.4219 7.3665 13.4811 7.8649 13.4774 8.35466C13.0924 8.13213 12.6422 8.01837 12.1741 8.05276L12.1711 8.05257C12.1539 7.77199 12.109 7.48889 12.0334 7.20684C11.6363 5.72533 10.5048 4.6372 9.13549 4.22844C9.25559 3.87667 9.29214 3.49087 9.22309 3.09892C9.2108 3.02922 9.19451 2.96108 9.17629 2.89409ZM4.7311 3.89107L4.78302 4.11879C4.87648 4.4488 5.04146 4.74263 5.25579 4.98896C3.98078 6.01355 3.35848 7.72904 3.8089 9.41059C3.81828 9.44559 3.82866 9.48025 3.83885 9.51479C3.38217 9.61268 2.98548 9.84137 2.68107 10.1556C2.63414 10.022 2.5897 9.88632 2.55244 9.74726C1.93301 7.43489 2.86717 5.07173 4.71504 3.76697L4.7311 3.89107Z" fill="currentColor"></path><path d="M7.99136 5.28105C8.87501 5.28105 9.59136 4.56471 9.59136 3.68105C9.59136 2.7974 8.87501 2.08105 7.99136 2.08105C7.1077 2.08105 6.39136 2.7974 6.39136 3.68105C6.39136 4.56471 7.1077 5.28105 7.99136 5.28105Z" stroke="currentColor"></path><path d="M3.94009 12.9417C4.82374 12.9417 5.54009 12.2254 5.54009 11.3417C5.54009 10.458 4.82374 9.7417 3.94009 9.7417C3.05643 9.7417 2.34009 10.458 2.34009 11.3417C2.34009 12.2254 3.05643 12.9417 3.94009 12.9417Z" stroke="currentColor"></path><path d="M12.0851 12.9417C12.9688 12.9417 13.6851 12.2254 13.6851 11.3417C13.6851 10.458 12.9688 9.7417 12.0851 9.7417C11.2015 9.7417 10.4851 10.458 10.4851 11.3417C10.4851 12.2254 11.2015 12.9417 12.0851 12.9417Z" stroke="currentColor"></path></svg>`
			},
			"browse-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M4.9375 5.90295H11.0625" stroke="currentColor"></path><path d="M4.9375 9.02991H8.27841" stroke="currentColor"></path><path d="M12.5 1.32617C13.3039 1.32617 14 1.95171 14 2.77637V13.2246C13.9996 14.0489 13.3036 14.6738 12.5 14.6738H3.5C2.69637 14.6738 2.00042 14.0489 2 13.2246V2.77637C2 1.95171 2.69613 1.32617 3.5 1.32617H12.5ZM3.5 2.32617C3.1993 2.32617 3 2.55186 3 2.77637V13.2246C3.00044 13.4489 3.19963 13.6738 3.5 13.6738H12.5C12.8004 13.6738 12.9996 13.4489 13 13.2246V2.77637C13 2.55186 12.8007 2.32617 12.5 2.32617H3.5Z" fill="currentColor"></path></svg>`
			},
			"context-injection-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M5 2.5H3.5C3.23478 2.5 2.98043 2.60536 2.79289 2.79289C2.60536 2.98043 2.5 3.23478 2.5 3.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V3.5C13.5 3.23478 13.3946 2.98043 13.2071 2.79289C13.0196 2.60536 12.7652 2.5 12.5 2.5H11" stroke="currentColor"></path><path d="M8 0.5V7.5" stroke="currentColor"></path><path d="M5.5 5L8 7.5L10.5 5" stroke="currentColor"></path><path d="M5.5 11H10.5" stroke="currentColor"></path></svg>`
			},
			"link-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.59961 9.40051C6.82779 9.6334 7.10015 9.81842 7.40074 9.94472C7.70132 10.071 8.02409 10.1361 8.35013 10.1361C8.67618 10.1361 8.99894 10.071 9.29953 9.94472C9.60011 9.81842 9.87247 9.6334 10.1007 9.40051L12.9015 6.59967C13.3658 6.13541 13.6266 5.50572 13.6266 4.84915C13.6266 4.19258 13.3658 3.56289 12.9015 3.09863C12.4372 2.63436 11.8075 2.37354 11.151 2.37354C10.4944 2.37354 9.86472 2.63436 9.40045 3.09863L9.05034 3.44873" stroke="currentColor"></path><path d="M9.40051 6.59959C9.17233 6.3667 8.89997 6.18169 8.59939 6.05538C8.2988 5.92907 7.97603 5.86401 7.64999 5.86401C7.32395 5.86401 7.00118 5.92907 6.70059 6.05538C6.40001 6.18169 6.12765 6.3667 5.89946 6.59959L3.09863 9.40043C2.63436 9.8647 2.37354 10.4944 2.37354 11.151C2.37354 11.8075 2.63436 12.4372 3.09863 12.9015C3.56289 13.3657 4.19258 13.6266 4.84915 13.6266C5.50572 13.6266 6.13541 13.3657 6.59967 12.9015L6.94978 12.5514" stroke="currentColor"></path></svg>`
			},
			"right-up-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M11.7256 2.77441C12.5538 2.77469 13.2256 3.44616 13.2256 4.27441V10.1416H12.2256V4.27441C12.2256 3.99844 12.0015 3.77469 11.7256 3.77441H5.7207V2.77441H11.7256Z" fill="currentColor"></path><path d="M2.77441 13.2255L12.3756 3.62427" stroke="currentColor"></path></svg>`
			},
			"enhance-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M1.98486 2.95374H14.0151" stroke="currentColor"></path><path d="M1.98486 6.31787H14.0151" stroke="currentColor"></path><path d="M1.98486 9.68213H14.0151" stroke="currentColor"></path><path d="M1.98486 13.0463H8.4627" stroke="currentColor"></path></svg>`
			},
			"trash-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M1.28149 3.88831H14.7187" stroke="currentColor"></path><path d="M5.41602 3.88833V2.47962C5.41602 2.29282 5.52492 2.11366 5.71876 1.98157C5.9126 1.84948 6.17551 1.77527 6.44964 1.77527H9.55053C9.82466 1.77527 10.0876 1.84948 10.2814 1.98157C10.4753 2.11366 10.5842 2.29282 10.5842 2.47962V3.88833" stroke="currentColor"></path><path d="M2.57349 3.88831L3.19366 13.2943C3.21937 13.5502 3.33952 13.7872 3.53065 13.9593C3.72178 14.1313 3.97016 14.2259 4.22729 14.2246H11.7728C12.0299 14.2259 12.2783 14.1313 12.4694 13.9593C12.6605 13.7872 12.7807 13.5502 12.8064 13.2943L13.4266 3.88831" stroke="currentColor"></path><path d="M6.44946 6.98926V11.1238" stroke="currentColor"></path><path d="M9.55054 6.98926V11.1238" stroke="currentColor"></path></svg>`
			},
			"warning-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 14.5C11.5899 14.5 14.5 11.5899 14.5 8C14.5 4.41015 11.5899 1.5 8 1.5C4.41015 1.5 1.5 4.41015 1.5 8C1.5 11.5899 4.41015 14.5 8 14.5Z" stroke="currentColor"></path><path d="M8 4.29199V9.79199" stroke="currentColor"></path><path d="M8 10.708V11.708" stroke="currentColor"></path></svg>`
			},
			"check-circle-fill": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none" stroke-width="${strokeWidth}"><path d="M28.1936 14.6936L19.8066 23.0806C19.2373 23.65 18.7159 24.1742 18.24 24.5571C17.7389 24.9602 17.1365 25.3359 16.3657 25.458C15.9581 25.5225 15.5428 25.5225 15.1353 25.458C14.3645 25.3359 13.7621 24.9602 13.261 24.5571C12.7851 24.1742 12.2637 23.65 11.6943 23.0806L7.80737 19.1936L10.1936 16.8074L14.0806 20.6943C14.7033 21.317 15.0763 21.6873 15.377 21.9292C15.6523 22.1507 15.7109 22.1325 15.6626 22.1248C15.7208 22.1339 15.7802 22.1339 15.8384 22.1248C15.7901 22.1325 15.8486 22.1507 16.124 21.9292C16.4247 21.6873 16.7977 21.317 17.4204 20.6943L25.8074 12.3074L28.1936 14.6936Z" fill="currentColor"></path><path d="M32.8496 18.0005C32.8496 9.79906 26.2019 3.15137 18.0005 3.15137C9.79906 3.15137 3.15137 9.79906 3.15137 18.0005C3.15137 26.2019 9.79906 32.8496 18.0005 32.8496C26.2019 32.8496 32.8496 26.2019 32.8496 18.0005ZM35.7764 18.0005C35.7764 27.8173 27.8173 35.7764 18.0005 35.7764C8.18363 35.7764 0.224609 27.8173 0.224609 18.0005C0.224609 8.18363 8.18363 0.224609 18.0005 0.224609C27.8173 0.224609 35.7764 8.18363 35.7764 18.0005Z" fill="currentColor"></path></svg>`
			},
			"warning-triangle-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><path d="M6.87 2.6a1.33 1.33 0 0 1 2.26 0l5.34 9.33A1.33 1.33 0 0 1 13.33 14H2.67a1.33 1.33 0 0 1-1.14-2.07Z" stroke="currentColor"></path><path d="M8 6v3m0 2.33h.01" stroke="currentColor"></path></svg>`
			},
			"user-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 8.25C9.51878 8.25 10.75 7.01878 10.75 5.5C10.75 3.98122 9.51878 2.75 8 2.75C6.48122 2.75 5.25 3.98122 5.25 5.5C5.25 7.01878 6.48122 8.25 8 8.25Z" stroke="currentColor"></path><path d="M2.5 14.5C2.5 11.5 5.25 10.25 8 10.25C10.75 10.25 13.5 11.5 13.5 14.5" stroke="currentColor"></path></svg>`
			},
			"users-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6 8.25C7.51878 8.25 8.75 7.01878 8.75 5.5C8.75 3.98122 7.51878 2.75 6 2.75C4.48122 2.75 3.25 3.98122 3.25 5.5C3.25 7.01878 4.48122 8.25 6 8.25Z" stroke="currentColor"></path><path d="M1 14.5C1 11.5 3.5 10.25 6 10.25C8.5 10.25 11 11.5 11 14.5" stroke="currentColor"></path><path d="M10.5 2.9C11.65 3.35 12.45 4.35 12.45 5.5C12.45 6.65 11.65 7.65 10.5 8.1" stroke="currentColor"></path><path d="M12.4 10.6C13.9 11.3 15 12.6 15 14.5" stroke="currentColor"></path></svg>`
			},
			"paper-plane-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M4.74024 9.11029L1.82882 7.79865C1.75022 7.76323 1.75026 7.65161 1.82889 7.61626L12.9665 2.60943C13.0354 2.57846 13.1125 2.63213 13.1073 2.70749L12.3914 13.1388C12.3864 13.2117 12.3073 13.2548 12.2433 13.2194L6.12677 9.83657" stroke="currentColor"></path><path d="M8.44336 11.0825L6.2832 13.2843C6.22048 13.3482 6.11182 13.3038 6.11182 13.2143V9.86772C6.11182 9.84165 6.122 9.8166 6.1402 9.79793L12.972 2.78748" stroke="currentColor"></path></svg>`
			},
			"stop-fill": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M12.5 2.5H3.5C2.94772 2.5 2.5 2.94772 2.5 3.5V12.5C2.5 13.0523 2.94772 13.5 3.5 13.5H12.5C13.0523 13.5 13.5 13.0523 13.5 12.5V3.5C13.5 2.94772 13.0523 2.5 12.5 2.5Z" fill="currentColor"></path></svg>`
			},
			"paperclip-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M12.75 4.5V9.5C12.75 10.7598 12.2496 11.968 11.3588 12.8588C10.468 13.7496 9.25978 14.25 8 14.25C6.74022 14.25 5.53204 13.7496 4.64124 12.8588C3.75045 11.968 3.25 10.7598 3.25 9.5V5C3.25 4.13805 3.59241 3.3114 4.2019 2.7019C4.8114 2.09241 5.63805 1.75 6.5 1.75C7.36195 1.75 8.1886 2.09241 8.7981 2.7019C9.40759 3.3114 9.75 4.13805 9.75 5V9.5C9.75 9.96413 9.56563 10.4092 9.23744 10.7374C8.90925 11.0656 8.46413 11.25 8 11.25C7.53587 11.25 7.09075 11.0656 6.76256 10.7374C6.43437 10.4092 6.25 9.96413 6.25 9.5V5.5" stroke="currentColor"></path></svg>`
			},
			"loading-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M12.596 12.596C11.687 13.5049 10.5288 14.1239 9.26798 14.3747C8.00716 14.6255 6.70028 14.4968 5.51261 14.0048C4.32494 13.5129 3.30981 12.6798 2.59557 11.611C1.88134 10.5421 1.50008 9.2855 1.5 7.99998C1.50008 6.71446 1.88134 5.45783 2.59557 4.38898C3.30981 3.32013 4.32494 2.48707 5.51261 1.99513C6.70028 1.50319 8.00716 1.37447 9.26798 1.62524C10.5288 1.87602 11.687 2.49502 12.596 3.40398" stroke="currentColor"></path></svg>`
			},
			"download-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 1.95317V10.0469" stroke="currentColor"></path><path d="M4.25 6.29688L8 10.0469L11.75 6.29688" stroke="currentColor"></path><path d="M1.5 10.0469V13.158C1.5 13.3937 1.60536 13.6198 1.79289 13.7865C1.98043 13.9532 2.23478 14.0469 2.5 14.0469H13.5C13.7652 14.0469 14.0196 13.9532 14.2071 13.7865C14.3946 13.6198 14.5 13.3937 14.5 13.158V10.0469" stroke="currentColor"></path></svg>`
			},
			"play-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 14.5C11.5899 14.5 14.5 11.5899 14.5 8C14.5 4.41015 11.5899 1.5 8 1.5C4.41015 1.5 1.5 4.41015 1.5 8C1.5 11.5899 4.41015 14.5 8 14.5Z" stroke="currentColor"></path><path d="M10.3329 7.91346C10.3996 7.95195 10.3996 8.04818 10.3329 8.08667L6.78304 10.1362C6.71638 10.1747 6.63304 10.1266 6.63304 10.0496L6.63304 5.95055C6.63304 5.87357 6.71638 5.82546 6.78304 5.86395L10.3329 7.91346Z" stroke="currentColor"></path></svg>`
			},
			"pause-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 14.5C11.5899 14.5 14.5 11.5899 14.5 8C14.5 4.41015 11.5899 1.5 8 1.5C4.41015 1.5 1.5 4.41015 1.5 8C1.5 11.5899 4.41015 14.5 8 14.5Z" stroke="currentColor"></path><path d="M6.5 5V11" stroke="currentColor"></path><path d="M9.5 5V11" stroke="currentColor"></path></svg>`
			},
			"fullscreen-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.33154 9.40576V13.1685C2.3318 13.4444 2.55556 13.6685 2.83154 13.6685H6.49463V14.6685H2.83154C2.00328 14.6685 1.3318 13.9967 1.33154 13.1685V9.40576H2.33154ZM13.1685 1.33154C13.9964 1.33199 14.6683 2.00352 14.6685 2.83154V6.40576H13.6685V2.83154C13.6683 2.5558 13.4441 2.33199 13.1685 2.33154H9.49463V1.33154H13.1685Z" fill="currentColor"></path><path d="M9.4292 6.57077L13.914 2.08594" stroke="currentColor"></path><path d="M6.57077 9.4292L2.08594 13.914" stroke="currentColor"></path></svg>`
			},
			"code-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.27612 1.5L4.52612 14.5" stroke="currentColor"></path><path d="M11.4739 1.5L9.72388 14.5" stroke="currentColor"></path><path d="M2.39868 5.5H14.0681" stroke="currentColor"></path><path d="M1.93188 10.5H13.6013" stroke="currentColor"></path></svg>`
			},
			"cordis-plugin-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3.16143 6.59068L1.75205 8.00006L3.10619 9.35419L2.39908 10.0613L0.832948 8.49517C0.559581 8.2218 0.559582 7.77831 0.832948 7.50494L2.45432 5.88357L3.16143 6.59068ZM8.49511 15.1671C8.22176 15.4405 7.77826 15.4404 7.50489 15.1671L5.93461 13.5968L6.64172 12.8897L8 14.248L9.40938 12.8386L10.1165 13.5457L8.49511 15.1671ZM15.1671 7.50494C15.4403 7.7782 15.4401 8.22179 15.1671 8.49517L13.652 10.0102L12.9449 9.30309L14.248 8.00006L12.8897 6.64178L13.5968 5.93467L15.1671 7.50494ZM9.35414 3.10624L8 1.7521L6.69696 3.05514L5.98986 2.34803L7.50489 0.833003C7.77828 0.559981 8.22186 0.559752 8.49511 0.833003L10.0612 2.39913L9.35414 3.10624Z" fill="currentColor"></path><circle cx="8" cy="8" r="1.76221" stroke="currentColor"></circle></svg>`
			},
			"api-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3 4L7 8L3 12" stroke="currentColor"></path><path d="M9 12H13" stroke="currentColor"></path></svg>`
			},
			"personalization-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3.25 7.16357C3.20417 7.32247 3.17778 7.48993 3.17773 7.66357C3.17773 7.83698 3.20336 8.00486 3.24902 8.16357H1.85742V7.16357H3.25ZM14.1426 8.16357H6.71484C6.76052 8.00485 6.78613 7.837 6.78613 7.66357C6.78609 7.48991 6.75971 7.32249 6.71387 7.16357H14.1426V8.16357Z" fill="currentColor"></path><path d="M9.1377 11.9092C9.08596 12.0666 9.05668 12.2344 9.05664 12.4092C9.05664 12.5838 9.08606 12.7518 9.1377 12.9092H1.85742V11.9092H9.1377ZM14.1426 12.9092H12.1816C12.2332 12.7519 12.2617 12.5838 12.2617 12.4092C12.2617 12.2345 12.2333 12.0666 12.1816 11.9092H14.1426V12.9092Z" fill="currentColor"></path><path d="M9.1123 3.09106C9.06138 3.24865 9.03324 3.41653 9.0332 3.59106C9.0332 3.76549 9.06148 3.93355 9.1123 4.09106H1.85742V3.09106H9.1123ZM14.1426 4.09106H12.207C12.2578 3.93358 12.2861 3.76545 12.2861 3.59106C12.2861 3.41657 12.2579 3.24862 12.207 3.09106H14.1426V4.09106Z" fill="currentColor"></path><circle cx="4.97065" cy="7.66401" r="1.35151" stroke="currentColor"></circle><circle cx="10.6596" cy="12.4091" r="1.35151" stroke="currentColor"></circle><circle cx="10.6596" cy="3.59101" r="1.35151" stroke="currentColor"></circle></svg>`
			},
			"project-add-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M5.54492 2.06738C5.91034 2.06754 6.26318 2.20149 6.53711 2.44336L7.94043 3.68164V4.7998C7.71462 4.74105 7.50367 4.63139 7.32617 4.47461L5.87598 3.19238C5.78477 3.11185 5.66658 3.06754 5.54492 3.06738H2.94922C2.67322 3.06738 2.44946 3.29145 2.44922 3.56738V12.4326C2.44927 12.7087 2.67311 12.9326 2.94922 12.9326H12.9326C13.2086 12.9325 13.4326 12.7086 13.4326 12.4326V8.53613H14.4326V12.4326C14.4326 13.2609 13.7609 13.9325 12.9326 13.9326H2.94922C2.12083 13.9326 1.44927 13.261 1.44922 12.4326V3.56738C1.44946 2.73916 2.12094 2.06738 2.94922 2.06738H5.54492Z" fill="currentColor"></path><path d="M9.75977 4.50208H14.5509" stroke="currentColor"></path><path d="M12.1492 6.89758L12.1492 2.10642" stroke="currentColor"></path></svg>`
			},
			"folder-open-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M12.3994 13.5986H2.04956C1.49728 13.5986 1.04956 13.1509 1.04956 12.5986V3.40137C1.04956 2.84908 1.49728 2.40137 2.04956 2.40137H4.76632C5.01016 2.40137 5.24561 2.49046 5.42836 2.6519L6.94088 3.98799C7.12364 4.14943 7.35908 4.23852 7.60293 4.23852H12.3994C12.9517 4.23852 13.3994 4.68624 13.3994 5.23852V7.16991" stroke="currentColor"></path><path d="M2.55911 7.93683C2.67584 7.49906 3.07229 7.19446 3.52536 7.19446H13.6491C14.3061 7.19446 14.7846 7.81725 14.6153 8.45209L13.4411 12.856C13.3244 13.2938 12.9279 13.5984 12.4748 13.5984H2.35113C1.69411 13.5984 1.21562 12.9756 1.38489 12.3407L2.55911 7.93683Z" stroke="currentColor"></path></svg>`
			},
			"folder-open": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.55912 7.93683C2.67584 7.49906 3.0723 7.19446 3.52536 7.19446H13.6491C14.3061 7.19446 14.7846 7.81725 14.6153 8.45209L13.4411 12.856C13.3244 13.2938 12.9279 13.5984 12.4748 13.5984H2.35113C1.69411 13.5984 1.21562 12.9756 1.38489 12.3407L2.55912 7.93683Z" fill="currentColor" opacity="0.16"></path><path d="M13.6491 6.69446C14.6346 6.69453 15.3522 7.62895 15.0983 8.58118L13.9245 12.9845C13.7494 13.6412 13.1539 14.0988 12.4743 14.0988H2.35126C1.36574 14.0988 0.648153 13.1643 0.902044 12.212L2.07587 7.80774C2.25102 7.15128 2.84567 6.69455 3.52509 6.69446H13.6491ZM3.52509 7.69446C3.29865 7.69455 3.10004 7.84674 3.04169 8.06555L1.86786 12.4698C1.78345 12.7872 2.02285 13.0988 2.35126 13.0988H12.4743C12.7007 13.0988 12.8992 12.9463 12.9577 12.7277L14.1325 8.32336C14.2171 8.00598 13.9776 7.69453 13.6491 7.69446H3.52509Z" fill="currentColor"></path><path d="M4.7666 1.90137C5.13227 1.90144 5.48571 2.03525 5.75977 2.27734L7.27246 3.61328C7.36379 3.69382 7.48174 3.73828 7.60352 3.73828H12.3994C13.2276 3.73841 13.8993 4.41005 13.8994 5.23828V6.7168C13.8183 6.70327 13.735 6.69436 13.6494 6.69434H12.8994V5.23828C12.8993 4.96233 12.6754 4.73841 12.3994 4.73828H7.60352C7.23781 4.73828 6.88446 4.60438 6.61035 4.3623L5.09766 3.02637C5.00636 2.94576 4.88838 2.90144 4.7666 2.90137H2.0498C1.77366 2.90137 1.5498 3.12523 1.5498 3.40137V9.78223L0.902344 12.2119C0.648452 13.1642 1.36604 14.0986 2.35156 14.0986H2.0498C1.2214 14.0986 0.549838 13.427 0.549805 12.5986V3.40137C0.549805 2.57294 1.22138 1.90137 2.0498 1.90137H4.7666Z" fill="currentColor"></path></svg>`
			},
			"folder-close": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M1.50439 3.11059C1.50439 2.55831 1.95211 2.1106 2.50439 2.1106H5.43389C5.67773 2.1106 5.91318 2.19969 6.09593 2.36113L7.71649 3.79265C7.89924 3.95409 8.1347 4.04319 8.3785 4.04319H13.4958C14.0481 4.04319 14.4958 4.4909 14.4958 5.04319V12.8894C14.4958 13.4417 14.0481 13.8894 13.4958 13.8894H2.50439C1.95211 13.8894 1.50439 13.4417 1.50439 12.8894V4.04319V3.11059Z" stroke="currentColor"></path><path d="M3.63501 7.66614H12.3647" stroke="currentColor"></path></svg>`
			},
			"tree-corner": {
				size: 10,
				aspect: [8, 10],
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 11" fill="none" stroke-width="${strokeWidth}"><path d="M0.5 0V7C0.5 7.79565 0.81607 8.55871 1.37868 9.12132C1.94129 9.68393 2.70435 10 3.5 10H8.5" stroke="currentColor"></path></svg>`
			},
			"light-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8.00007 11.8117C10.1052 11.8117 11.8117 10.1052 11.8117 8.00007C11.8117 5.89499 10.1052 4.18848 8.00007 4.18848C5.89499 4.18848 4.18848 5.89499 4.18848 8.00007C4.18848 10.1052 5.89499 11.8117 8.00007 11.8117Z" stroke="currentColor"></path><path d="M13.3899 8H15.1499" stroke="currentColor"></path><path d="M11.8115 11.8115L13.0556 13.0556" stroke="currentColor"></path><path d="M8 13.3901V15.1501" stroke="currentColor"></path><path d="M4.18868 11.8115L2.94458 13.0556" stroke="currentColor"></path><path d="M2.6101 8H0.850098" stroke="currentColor"></path><path d="M4.18868 4.18856L2.94458 2.94446" stroke="currentColor"></path><path d="M8 2.6101V0.850098" stroke="currentColor"></path><path d="M11.8115 4.18856L13.0556 2.94446" stroke="currentColor"></path></svg>`
			},
			"dark-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M14.1127 8.70663C14.2576 8.60602 14.4627 8.71355 14.4386 8.88834C14.2901 9.96567 13.8731 10.9912 13.2229 11.8692C12.479 12.8735 11.4613 13.6421 10.2917 14.0829C9.1222 14.5236 7.85038 14.6179 6.62865 14.3543C5.40692 14.0907 4.28709 13.4805 3.40332 12.5967C2.51955 11.7129 1.90931 10.5931 1.64572 9.37135C1.38212 8.14962 1.47635 6.87779 1.91711 5.70825C2.35787 4.5387 3.12647 3.52103 4.13083 2.77714C5.00878 2.12689 6.03433 1.70994 7.11166 1.5614C7.28645 1.5373 7.39397 1.74238 7.29337 1.88734C6.68703 2.76099 6.37885 3.81241 6.42313 4.88345C6.47392 6.11194 6.98471 7.27645 7.85413 8.14587C8.72355 9.01529 9.88805 9.52608 11.1166 9.57687C12.1876 9.62114 13.239 9.31296 14.1127 8.70663Z" stroke="currentColor"></path></svg>`
			},
			"followsystem-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V11.5C1.5 12.0523 1.94772 12.5 2.5 12.5H13.5C14.0523 12.5 14.5 12.0523 14.5 11.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z" stroke="currentColor"></path><path d="M5 14.5H11" stroke="currentColor"></path></svg>`
			},
			"data-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M7.8667 0.349609C8.96906 0.349634 10.0601 0.481272 11.0317 0.735352C11.9973 0.987845 12.8453 1.362 13.4644 1.84766C14.0744 2.32629 14.507 2.95539 14.5161 3.69336H14.5171V8.53516C14.0843 8.32076 13.6108 8.17679 13.1108 8.11816C13.1831 7.96848 13.2162 7.82856 13.2163 7.70312V5.76758C12.6269 6.16618 11.8739 6.47995 11.0317 6.7002C10.0602 6.95423 8.96896 7.08494 7.8667 7.08496C6.76461 7.08493 5.67411 6.95415 4.70264 6.7002C3.85994 6.48006 3.10694 6.1662 2.51709 5.76758V7.70312L2.521 7.78418C2.56374 8.19554 2.93361 8.74414 3.91357 9.23145C4.9281 9.73585 6.35004 10.0371 7.8667 10.0371C8.26373 10.0371 8.6543 10.0141 9.03271 9.97461C8.75596 10.3799 8.54664 10.8349 8.42041 11.3232C8.23666 11.3313 8.0518 11.3369 7.8667 11.3369C6.20108 11.3369 4.57025 11.01 3.33447 10.3955C3.04163 10.2499 2.76658 10.0836 2.51709 9.90039V11.6738C2.51728 12.1379 2.88589 12.7556 3.92236 13.292C4.93457 13.8157 6.35342 14.1289 7.8667 14.1289C8.12318 14.1289 8.37694 14.1161 8.62646 14.0986C8.82021 14.5535 9.08999 14.9682 9.41943 15.3271C8.91285 15.3934 8.39149 15.4287 7.8667 15.4287C6.19761 15.4287 4.56379 15.0869 3.32568 14.4463C2.11244 13.8185 1.21649 12.8562 1.21631 11.6738V3.76367C1.21595 3.74853 1.21438 3.733 1.21436 3.71777C1.21436 2.96917 1.65103 2.33053 2.26807 1.84668C2.88747 1.36112 3.73675 0.987685 4.70264 0.735352C5.67413 0.481376 6.76457 0.349636 7.8667 0.349609ZM7.8667 1.65039C6.86269 1.65042 5.88326 1.77028 5.03076 1.99316C4.17183 2.2176 3.50421 2.52956 3.06982 2.87012C2.65043 3.19909 2.52622 3.48898 2.51709 3.69336V3.74414C2.52719 3.94845 2.65185 4.23772 3.06982 4.56543C3.50425 4.90601 4.17172 5.21795 5.03076 5.44238C5.88326 5.66527 6.8627 5.78513 7.8667 5.78516C8.8707 5.78513 9.85015 5.66525 10.7026 5.44238C11.5611 5.21787 12.2286 4.9049 12.6626 4.56445C13.0982 4.22252 13.2163 3.9231 13.2163 3.71777L13.2104 3.63574C13.1818 3.43623 13.044 3.16941 12.6626 2.87012C12.2286 2.52957 11.5614 2.21773 10.7026 1.99316C9.85009 1.77025 8.8708 1.65041 7.8667 1.65039Z" fill="currentColor"></path><path d="M12.8936 10.0361L13.2061 10.5566C13.2296 10.5959 13.2651 10.6562 13.3027 10.707C13.3469 10.7666 13.4148 10.8431 13.5195 10.9023C13.6244 10.9617 13.725 10.9801 13.7988 10.9873C13.8619 10.9934 13.9318 10.9932 13.9775 10.9932H14.6162L14.8896 11.4502L14.5947 11.9443C14.5698 11.9859 14.5312 12.0483 14.5029 12.1084C14.4781 12.1611 14.4514 12.2312 14.4395 12.3164L14.4326 12.4072L14.4395 12.4971C14.4514 12.5825 14.4781 12.6532 14.5029 12.7061C14.5312 12.7661 14.5689 12.8287 14.5938 12.8701L14.8896 13.3633L14.6162 13.8213H13.9775C13.9318 13.8213 13.8619 13.821 13.7988 13.8271C13.7433 13.8326 13.6728 13.8442 13.5967 13.875L13.5195 13.9121C13.4148 13.9714 13.3469 14.0478 13.3027 14.1074C13.265 14.1583 13.2296 14.2186 13.2061 14.2578L12.8936 14.7783H12.3115L11.999 14.2578C11.9755 14.2186 11.9401 14.1583 11.9023 14.1074C11.8693 14.0628 11.823 14.0083 11.7578 13.959L11.6855 13.9121L11.6074 13.875C11.5316 13.8445 11.4615 13.8325 11.4062 13.8271C11.3432 13.821 11.2733 13.8213 11.2275 13.8213H10.5889L10.3135 13.3633L10.6104 12.8701C10.6352 12.8287 10.6739 12.7661 10.7021 12.7061C10.7352 12.6357 10.7724 12.534 10.7725 12.4072C10.7724 12.2804 10.7352 12.1788 10.7021 12.1084C10.6739 12.0483 10.6353 11.9859 10.6104 11.9443L10.3135 11.4502L10.5889 10.9932H11.2275C11.2733 10.9932 11.3432 10.9934 11.4062 10.9873C11.4801 10.9801 11.5808 10.9616 11.6855 10.9023C11.7903 10.843 11.8582 10.7666 11.9023 10.707C11.94 10.6562 11.9755 10.5959 11.999 10.5566L12.3115 10.0361H12.8936Z" stroke="currentColor" stroke-miterlimit="10"></path></svg>`
			},
			"database-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M13.1967 5.1869C13.7232 4.77378 14.0003 4.30517 14.0001 3.82819C14.0003 3.3512 13.7232 2.88259 13.1967 2.46947C12.6702 2.05635 11.9128 1.71328 11.0006 1.47475C10.0885 1.23621 9.05371 1.11062 8.00039 1.1106C6.94707 1.11057 5.9123 1.23612 5.00009 1.47461C4.08742 1.71301 3.32948 2.05604 2.80249 2.46919C2.2755 2.88235 1.99805 3.35106 1.99805 3.82819C1.99805 4.30531 2.2755 4.77402 2.80249 5.18718C3.32948 5.60033 4.08742 5.94336 5.00009 6.18176C5.9123 6.42025 6.94707 6.5458 8.00039 6.54578C9.05371 6.54575 10.0885 6.42016 11.0006 6.18163C11.9128 5.94309 12.6702 5.60002 13.1967 5.1869Z" stroke="currentColor"></path><path d="M2 3.80371V11.7848" stroke="currentColor"></path><path d="M14 3.80371V11.7848" stroke="currentColor"></path><path d="M2 7.81396C2 8.60524 2.63214 9.36411 3.75736 9.92363C4.88258 10.4832 6.4087 10.7975 8 10.7975C9.5913 10.7975 11.1174 10.4832 12.2426 9.92363C13.3679 9.36411 14 8.60524 14 7.81396" stroke="currentColor"></path><path d="M2 11.7847C2 12.6081 2.63214 13.3977 3.75736 13.98C4.88258 14.5622 6.4087 14.8893 8 14.8893C9.5913 14.8893 11.1174 14.5622 12.2426 13.98C13.3679 13.3977 14 12.6081 14 11.7847" stroke="currentColor"></path></svg>`
			},
			"clock-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor"></path><path d="M8 4.31V8.46L11 10.08" stroke="currentColor"></path></svg>`
			},
			"gauge-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3.4041 13.096C2.49514 12.187 1.87614 11.0288 1.62537 9.76798C1.37459 8.50716 1.50331 7.20028 1.99525 6.01261C2.48719 4.82494 3.32025 3.80981 4.3891 3.09557C5.45795 2.38134 6.71458 2.00008 8.0001 2C9.28563 2.00008 10.5423 2.38134 11.6111 3.09557C12.68 3.80981 13.513 4.82494 14.005 6.01261C14.4969 7.20028 14.6256 8.50716 14.3748 9.76798C14.1241 11.0288 13.5051 12.187 12.5961 13.096" stroke="currentColor"></path><path d="M8 8.49994L11.6114 4.88855" stroke="currentColor"></path><path d="M8 9.75C8.69036 9.75 9.25 9.19036 9.25 8.5C9.25 7.80964 8.69036 7.25 8 7.25C7.30964 7.25 6.75 7.80964 6.75 8.5C6.75 9.19036 7.30964 9.75 8 9.75Z" fill="currentColor"></path></svg>`
			},
			"send-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.97211 1.94476C7.55785 1.35914 8.50767 1.35919 9.09343 1.94476L13.921 6.77228L13.2138 7.47939L8.38632 2.65187C8.19108 2.45682 7.87443 2.45677 7.67922 2.65187L2.74397 7.58711L2.03687 6.88L6.97211 1.94476Z" fill="currentColor"></path><path d="M7.97571 14.5732L8.02421 2.34139" stroke="currentColor"></path></svg>`
			},
			"queue-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M5 6.75H11" stroke="currentColor"></path><path d="M5 9H8" stroke="currentColor"></path><path d="M2.37067 11.2497C1.5872 9.89252 1.32042 8.29798 1.61945 6.7597C1.91847 5.22141 2.76317 3.84293 3.99801 2.87809C5.23285 1.91325 6.7747 1.427 8.33964 1.50888C9.90458 1.59076 11.3873 2.23526 12.5147 3.32369C13.6422 4.41232 14.3384 5.8717 14.4751 7.43304C14.6118 8.99438 14.1797 10.5525 13.2585 11.8205C12.3372 13.0885 10.9889 13.9809 9.4617 14.3334C8.18666 14.6277 6.8587 14.529 5.64964 14.0601C5.17095 13.8745 4.76937 13.4929 4.26509 13.3963C3.67389 13.2832 2.95232 13.5595 2.0377 14.3334" stroke="currentColor"></path></svg>`
			},
			"checklist-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M3.75 6.25C4.7165 6.25 5.5 5.4665 5.5 4.5C5.5 3.5335 4.7165 2.75 3.75 2.75C2.7835 2.75 2 3.5335 2 4.5C2 5.4665 2.7835 6.25 3.75 6.25Z" stroke="currentColor"></path><path d="M7.5 4.5H13.5" stroke="currentColor"></path><path d="M3.75 13.25C4.7165 13.25 5.5 12.4665 5.5 11.5C5.5 10.5335 4.7165 9.75 3.75 9.75C2.7835 9.75 2 10.5335 2 11.5C2 12.4665 2.7835 13.25 3.75 13.25Z" stroke="currentColor"></path><path d="M7.5 11.5H13.5" stroke="currentColor"></path></svg>`
			},
			"list-pen-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M4.9375 5.90295H11.0625" stroke="currentColor"></path><path d="M4.9375 9.02991H8.27841" stroke="currentColor"></path><path d="M12.5 1.32617C13.3039 1.32617 14 1.95171 14 2.77637V7.61328L13 8.68164V2.77637C13 2.55186 12.8007 2.32617 12.5 2.32617H3.5C3.1993 2.32617 3 2.55186 3 2.77637V13.2246C3.00044 13.4489 3.19963 13.6738 3.5 13.6738H8.32812L7.39258 14.6738H3.5C2.69637 14.6738 2.00042 14.0489 2 13.2246V2.77637C2 1.95171 2.69613 1.32617 3.5 1.32617H12.5Z" fill="currentColor"></path><path d="M8.97212 14.3693C9.17511 14.5723 9.37811 14.7753 9.5811 14.9783C9.67012 14.8953 9.75914 14.8123 9.84815 14.7293C11.4505 13.2352 13.0528 11.7411 14.6551 10.247C14.7441 10.164 14.8331 10.081 14.9221 9.99803C14.5989 9.6748 14.2756 9.35157 13.9524 9.02834C13.8694 9.11736 13.7864 9.20637 13.7034 9.29539C12.2093 10.8977 10.7152 12.5 9.22113 14.1023C9.13813 14.1913 9.05513 14.2803 8.97212 14.3693Z" fill="currentColor"></path><path d="M11.6323 13.7841C11.6323 14.0395 11.6323 14.295 11.6323 14.5504C11.6812 14.5523 11.7301 14.5543 11.779 14.5562C12.659 14.5913 13.539 14.6263 14.419 14.6614C14.4679 14.6633 14.5168 14.6653 14.5657 14.6672C14.5657 14.3339 14.5657 14.0006 14.5657 13.6672C14.5168 13.6692 14.4679 13.6711 14.419 13.6731C13.539 13.7081 12.659 13.7432 11.779 13.7783C11.7301 13.7802 11.6812 13.7821 11.6323 13.7841Z" fill="currentColor"></path></svg>`
			},
			"goal-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M14.5001 8C14.5 9.28552 14.1188 10.5422 13.4045 11.611C12.6903 12.6799 11.6752 13.5129 10.4875 14.0049C9.29982 14.4968 7.99295 14.6255 6.73212 14.3747C5.4713 14.124 4.31314 13.505 3.4041 12.596C2.49514 11.687 1.87614 10.5288 1.62537 9.26798C1.37459 8.00716 1.50331 6.70028 1.99525 5.51261C2.48719 4.32494 3.32025 3.30981 4.3891 2.59557C5.45795 1.88134 6.71458 1.50008 8.0001 1.5" stroke="currentColor"></path><path d="M11.5 8C11.5001 8.69227 11.2948 9.36901 10.9102 9.94463C10.5257 10.5202 9.97901 10.9689 9.33944 11.2338C8.69986 11.4987 7.99609 11.5681 7.31712 11.433C6.63816 11.2979 6.01449 10.9645 5.52501 10.475C5.03548 9.98552 4.70209 9.36185 4.56702 8.68289C4.43195 8.00392 4.50127 7.30015 4.76619 6.66057C5.03112 6.021 5.47976 5.47436 6.05538 5.08978C6.631 4.70519 7.30774 4.49995 8.00001 4.5" stroke="currentColor"></path><path d="M8.00024 7.99976L11.2 4.80005" stroke="currentColor"></path><path d="M12.4719 5.62245C12.4246 5.66972 12.3569 5.69025 12.2913 5.67715L10.7814 5.37555C10.7022 5.35972 10.6402 5.29781 10.6244 5.2186L10.3228 3.70866C10.3097 3.6431 10.3302 3.57533 10.3775 3.52806L12.1826 1.723C12.2863 1.61929 12.4627 1.65879 12.5122 1.79684L12.9271 2.95225C12.9472 3.00847 12.9915 3.05272 13.0477 3.07291L14.2031 3.48774C14.3412 3.5373 14.3807 3.71368 14.277 3.81739L12.4719 5.62245Z" stroke="currentColor"></path></svg>`
			},
			"sparkle": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M5.875 3C5.875 6.33333 7.54167 8 10.875 8C7.54167 8 5.875 9.66667 5.875 13C5.875 9.66667 4.20833 8 0.875 8C4.20833 8 5.875 6.33333 5.875 3Z" stroke="currentColor"></path><path d="M12.375 1.55823C12.375 3.39156 13.2917 4.30823 15.125 4.30823C13.2917 4.30823 12.375 5.22489 12.375 7.05823C12.375 5.22489 11.4583 4.30823 9.625 4.30823C11.4583 4.30823 12.375 3.39156 12.375 1.55823Z" stroke="currentColor"></path><path d="M12.375 10.4418C12.375 11.7751 13.0417 12.4418 14.375 12.4418C13.0417 12.4418 12.375 13.1084 12.375 14.4418C12.375 13.1084 11.7083 12.4418 10.375 12.4418C11.7083 12.4418 12.375 11.7751 12.375 10.4418Z" stroke="currentColor"></path></svg>`
			},
			"inspect-outline": {
				size: 12,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M4.67398 4.25061L1.36094 7.86484C1.29085 7.9413 1.29085 8.05866 1.36094 8.13513L4.67398 11.7494" stroke="currentColor"></path><path d="M11.3262 4.25061L14.6392 7.86484C14.7093 7.9413 14.7093 8.05866 14.6392 8.13513L11.3262 11.7494" stroke="currentColor"></path><path d="M9.56222 3.62573L6.43774 12.3743" stroke="currentColor"></path></svg>`
			},
			"skill-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17 17" fill="none" stroke-width="${strokeWidth}"><path d="M4.57788 5.77124H10.7029" stroke="currentColor"></path><path d="M4.57788 8.89819H7.91879" stroke="currentColor"></path><path d="M12.1404 1.19446C12.9442 1.19446 13.6404 1.81999 13.6404 2.64465V8.89856H12.6404V2.64465C12.6404 2.42015 12.4411 2.19446 12.1404 2.19446H3.14038C2.83968 2.19446 2.64038 2.42015 2.64038 2.64465V13.0929C2.64082 13.3172 2.84001 13.5421 3.14038 13.5421H8.88159V14.5421H3.14038C2.33675 14.5421 1.6408 13.9172 1.64038 13.0929V2.64465C1.64038 1.81999 2.33651 1.19446 3.14038 1.19446H12.1404Z" fill="currentColor"></path><path d="M12.0051 15.1056C12.0051 13.6395 10.8166 12.451 9.35059 12.451C10.8166 12.451 12.0051 11.2626 12.0051 9.79651C12.0051 11.2626 13.1936 12.451 14.6597 12.451C13.1936 12.451 12.0051 13.6395 12.0051 15.1056Z" stroke="currentColor"></path></svg>`
			},
			"question-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M8 14.5C11.5899 14.5 14.5 11.5899 14.5 8C14.5 4.41015 11.5899 1.5 8 1.5C4.41015 1.5 1.5 4.41015 1.5 8C1.5 11.5899 4.41015 14.5 8 14.5Z" stroke="currentColor"></path><path d="M5.75 6.69646C5.75 6.29865 5.88196 5.90976 6.12919 5.57899C6.37643 5.24821 6.72783 4.99041 7.13896 4.83817C7.5501 4.68593 8.0025 4.6461 8.43895 4.72371C8.87541 4.80132 9.27632 4.99289 9.59099 5.27419C9.90566 5.55549 10.12 5.91388 10.2068 6.30406C10.2936 6.69423 10.249 7.09866 10.0787 7.4662C9.90843 7.83373 9.62004 8.14787 9.25003 8.36889C9.19476 8.4019 9.13803 8.43262 9.08004 8.46099C8.52566 8.73217 8 9.20817 8 9.82532" stroke="currentColor"></path><path d="M8 10.7416V11.7416" stroke="currentColor"></path></svg>`
			},
			"info-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="none" stroke-width="${strokeWidth}"><path d="M12.5757 7.00012C12.5757 3.92085 10.0794 1.42463 7.00012 1.42456C3.9208 1.42456 1.42456 3.9208 1.42456 7.00012C1.42463 10.0794 3.92085 12.5757 7.00012 12.5757C10.0793 12.5756 12.5756 10.0793 12.5757 7.00012ZM13.8002 7.00012C13.8001 10.7559 10.7559 13.8001 7.00012 13.8002C3.2443 13.8002 0.199291 10.7559 0.199219 7.00012C0.199219 3.24426 3.24426 0.199219 7.00012 0.199219C10.7559 0.199291 13.8002 3.2443 13.8002 7.00012Z" fill="currentColor"></path><path d="M7.6127 3.18921V4.55986H6.38735V3.18921H7.6127Z" fill="currentColor"></path><path d="M7.6127 5.68921V10.8109H6.38735V5.68921H7.6127Z" fill="currentColor"></path></svg>`
			},
			"plugin-pinwheel-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M7.84457 5.06199C11.6605 4.93876 14.7962 6.14848 14.8484 7.76397C14.8875 8.97461 13.1838 10.0696 10.7215 10.5942" stroke="currentColor"></path><path d="M5.12742 8.07731C5.00419 4.26138 6.21391 1.12568 7.8294 1.07351C9.04004 1.03441 10.135 2.73808 10.6596 5.20037" stroke="currentColor"></path><path d="M8.02457 10.6802C4.20865 10.8034 1.07294 9.5937 1.02077 7.97821C0.981678 6.76758 2.68535 5.67262 5.14763 5.14798" stroke="currentColor"></path><path d="M10.7476 7.89535C10.8708 11.7113 9.66109 14.847 8.0456 14.8991C6.83496 14.9382 5.74 13.2346 5.21536 10.7723" stroke="currentColor"></path></svg>`
			},
			"alarm-clock-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17 17" fill="none" stroke-width="${strokeWidth}"><path d="M4.09372 11.9895L3.11865 14.0387" stroke="currentColor"></path><path d="M12.1392 11.9895L13.1143 14.0387" stroke="currentColor"></path><path d="M8.11646 4.78442V8.03442L10.6165 9.53442" stroke="currentColor"></path><path d="M8.11646 13.4094C11.154 13.4094 13.6165 10.947 13.6165 7.90942C13.6165 4.87186 11.154 2.40942 8.11646 2.40942C5.07889 2.40942 2.61646 4.87186 2.61646 7.90942C2.61646 10.947 5.07889 13.4094 8.11646 13.4094Z" stroke="currentColor"></path><path d="M1.75952 4.74323C2.30657 3.65639 3.12646 2.73047 4.12926 2.05542" stroke="currentColor"></path><path d="M14.3345 4.74323C13.7874 3.65639 12.9675 2.73047 11.9647 2.05542" stroke="currentColor"></path></svg>`
			},
			"archive-outline": {
				size: 20,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5C1.5 5.05228 1.94772 5.5 2.5 5.5H13.5C14.0523 5.5 14.5 5.05228 14.5 4.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z" stroke="currentColor"></path><path d="M2.5 5.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V5.5" stroke="currentColor"></path><path d="M6.5 9.5H9.5" stroke="currentColor"></path></svg>`
			},
			"wrap-lines-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M2.3457 3.19299H13.6541" stroke="currentColor"></path><path d="M2.3457 7.46497H9.19332" stroke="currentColor"></path><path d="M2.3457 11.7369H6.4849" stroke="currentColor"></path><path d="M9.1936 7.46497H11.5183C12.6981 7.46497 13.6544 8.42132 13.6544 9.60103C13.6544 10.7808 12.6981 11.7371 11.5183 11.7371H9.1936" stroke="currentColor"></path><path d="M10.9505 9.7677L9.12262 11.5956C9.04452 11.6737 9.04452 11.8003 9.12262 11.8784L10.9505 13.7063" stroke="currentColor"></path></svg>`
			},
			"nowrap-fill": {
				size: 16,
				svg: () => "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2 15H1V1H2V15Z\" fill=\"currentColor\"></path><path d=\"M12.3535 7.64645C12.5487 7.84171 12.5487 8.15829 12.3535 8.35355L9.85352 10.8535L9.14648 10.1465L10.793 8.5H3.5V7.5H10.793L9.14648 5.85352L9.85352 5.14648L12.3535 7.64645Z\" fill=\"currentColor\"></path><path d=\"M15 15H14V1H15V15Z\" fill=\"currentColor\"></path></svg>"
			},
			"wrap-fill": {
				size: 16,
				svg: () => "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M10.9999 8C10.9999 6.89543 10.1046 6 9 6H4.5V5H9C10.6568 5 11.9999 6.34315 11.9999 8C11.9999 9.65685 10.6568 11 9 11H6.20703L6.85351 11.6465L6.14648 12.3535L4.64652 10.8536C4.45126 10.6583 4.45126 10.3417 4.64652 10.1464L6.14648 8.64648L6.85351 9.35352L6.20703 10H9C10.1046 10 10.9999 9.10457 10.9999 8Z\" fill=\"currentColor\"></path><path d=\"M2 15H1V1H2V15Z\" fill=\"currentColor\"></path><path d=\"M15 15H14V1H15V15Z\" fill=\"currentColor\"></path></svg>"
			},
			"compare-split-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V13.5C1.5 14.0523 1.94772 14.5 2.5 14.5H6C6.55228 14.5 7 14.0523 7 13.5V2.5C7 1.94772 6.55228 1.5 6 1.5Z" stroke="currentColor"></path><path d="M13.5 1.5H10C9.44772 1.5 9 1.94772 9 2.5V13.5C9 14.0523 9.44772 14.5 10 14.5H13.5C14.0523 14.5 14.5 14.0523 14.5 13.5V2.5C14.5 1.94772 14.0523 1.5 13.5 1.5Z" stroke="currentColor"></path></svg>`
			},
			"plan-outline": {
				size: 14,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M4.9375 5.90295H11.0625" stroke="currentColor"></path><path d="M4.9375 9.02991H8.27841" stroke="currentColor"></path><path d="M12.5 1.32617C13.3039 1.32617 14 1.95171 14 2.77637V7.61328L13 8.68164V2.77637C13 2.55186 12.8007 2.32617 12.5 2.32617H3.5C3.1993 2.32617 3 2.55186 3 2.77637V13.2246C3.00044 13.4489 3.19963 13.6738 3.5 13.6738H8.32812L7.39258 14.6738H3.5C2.69637 14.6738 2.00042 14.0489 2 13.2246V2.77637C2 1.95171 2.69613 1.32617 3.5 1.32617H12.5Z" fill="currentColor"></path><path d="M8.97212 14.3693C9.17511 14.5723 9.37811 14.7753 9.5811 14.9783C9.67012 14.8953 9.75914 14.8123 9.84815 14.7293C11.4505 13.2352 13.0528 11.7411 14.6551 10.247C14.7441 10.164 14.8331 10.081 14.9221 9.99803C14.5989 9.6748 14.2756 9.35157 13.9524 9.02834C13.8694 9.11736 13.7864 9.20637 13.7034 9.29539C12.2093 10.8977 10.7152 12.5 9.22113 14.1023C9.13813 14.1913 9.05513 14.2803 8.97212 14.3693Z" fill="currentColor"></path><path d="M11.6323 13.7841C11.6323 14.0395 11.6323 14.295 11.6323 14.5504C11.6812 14.5523 11.7301 14.5543 11.779 14.5562C12.659 14.5913 13.539 14.6263 14.419 14.6614C14.4679 14.6633 14.5168 14.6653 14.5657 14.6672C14.5657 14.3339 14.5657 14.0006 14.5657 13.6672C14.5168 13.6692 14.4679 13.6711 14.419 13.6731C13.539 13.7081 12.659 13.7432 11.779 13.7783C11.7301 13.7802 11.6812 13.7821 11.6323 13.7841Z" fill="currentColor"></path></svg>`
			},
			"compact-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path opacity="0.35" d="M8 14.5C11.5899 14.5 14.5 11.5899 14.5 8C14.5 4.41015 11.5899 1.5 8 1.5C4.41015 1.5 1.5 4.41015 1.5 8C1.5 11.5899 4.41015 14.5 8 14.5Z" stroke="currentColor"></path><path d="M8 1.5C8.85359 1.5 9.69883 1.66813 10.4874 1.99478C11.2761 2.32144 11.9926 2.80022 12.5962 3.40381C13.1998 4.00739 13.6786 4.72394 14.0052 5.51256C14.3319 6.30117 14.5 7.14641 14.5 8" stroke="currentColor"></path></svg>`
			},
			"shield-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M6.80132 2.14853C7.70663 1.80917 8.70422 1.80919 9.60952 2.14859L14.1296 3.84317V7.11961C14.1296 11.6089 10.7615 13.5975 8.20543 14.5779C5.64931 13.5975 2.28052 11.6089 2.28052 7.11961V3.84317L6.80132 2.14853Z" stroke="currentColor" stroke-linejoin="round"></path></svg>`
			},
			"check-circle-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M12.5303 6.53027L8.80273 10.2578C8.54967 10.5109 8.31796 10.7439 8.10645 10.9141C7.88375 11.0932 7.616 11.2602 7.27344 11.3145C7.09229 11.3431 6.90771 11.3431 6.72656 11.3145C6.384 11.2602 6.11625 11.0932 5.89355 10.9141C5.68204 10.7439 5.45033 10.5109 5.19727 10.2578L3.46973 8.53027L4.53027 7.46973L6.25781 9.19727C6.53457 9.47402 6.70036 9.63859 6.83398 9.74609C6.95637 9.84453 6.98241 9.83644 6.96094 9.83301C6.98679 9.83709 7.01321 9.83709 7.03906 9.83301C7.01759 9.83644 7.04363 9.84453 7.16602 9.74609C7.29964 9.63859 7.46543 9.47402 7.74219 9.19727L11.4697 5.46973L12.5303 6.53027Z" fill="currentColor"></path><path d="M14.5996 8C14.5996 4.35492 11.6451 1.40039 8 1.40039C4.35492 1.40039 1.40039 4.35492 1.40039 8C1.40039 11.6451 4.35492 14.5996 8 14.5996C11.6451 14.5996 14.5996 11.6451 14.5996 8ZM15.9004 8C15.9004 12.363 12.363 15.9004 8 15.9004C3.63695 15.9004 0.0996094 12.363 0.0996094 8C0.0996094 3.63695 3.63695 0.0996094 8 0.0996094C12.363 0.0996094 15.9004 3.63695 15.9004 8Z" fill="currentColor"></path></svg>`
			},
			"unarchive-outline": {
				size: 20,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke-width="${strokeWidth}"><path fill-rule="evenodd" clip-rule="evenodd" d="M15.8659 2.05975C17.2603 2.05995 18.3913 3.19096 18.3914 4.58527V5.4874C18.3914 6.02747 18.2192 6.52672 17.9303 6.93735C17.9336 6.96524 17.9388 6.99318 17.9388 7.02195V12.8884C17.9388 13.6345 17.9395 14.2379 17.8996 14.7254C17.8642 15.1593 17.7936 15.5499 17.6373 15.9141L17.5654 16.0685C17.278 16.6328 16.8405 17.1046 16.3038 17.434L16.0679 17.5661C15.66 17.7739 15.2196 17.8598 14.7237 17.9003C14.2362 17.9401 13.6327 17.9405 12.8867 17.9405H7.11122C6.36511 17.9405 5.76171 17.9401 5.27418 17.9003C4.84051 17.8649 4.44949 17.7952 4.08545 17.6391L3.93104 17.5661C3.36673 17.2785 2.89392 16.8414 2.56465 16.3044L2.43245 16.0685C2.22473 15.6608 2.13878 15.2211 2.09825 14.7254C2.05841 14.2379 2.05912 13.6345 2.05912 12.8884V7.02195C2.05912 6.99284 2.06422 6.96449 2.06758 6.93629C1.77931 6.52592 1.60858 6.02687 1.60858 5.4874V4.58527C1.60876 3.19084 2.73962 2.05975 4.1341 2.05975H15.8659ZM16.4984 7.92936C16.296 7.98169 16.0847 8.01288 15.8659 8.01291H4.1341C3.91478 8.01291 3.70246 7.98194 3.49955 7.92936V12.8884C3.49955 13.6582 3.50053 14.1927 3.53445 14.608C3.56769 15.0146 3.62923 15.244 3.71635 15.415L3.7925 15.5514C3.98339 15.8627 4.25749 16.1165 4.58464 16.2833L4.72529 16.3435C4.88095 16.3993 5.08638 16.4402 5.39158 16.4651C5.80685 16.4991 6.34138 16.5001 7.11122 16.5001H12.8867C13.6564 16.5001 14.1911 16.499 14.6063 16.4651C15.0128 16.432 15.2423 16.3703 15.4133 16.2833L15.5508 16.2061C15.8618 16.0152 16.116 15.7419 16.2827 15.415L16.3429 15.2732C16.3985 15.1177 16.4396 14.9128 16.4645 14.608C16.4985 14.1927 16.4984 13.6583 16.4984 12.8884V7.92936ZM4.1341 3.50019C3.53511 3.50019 3.0492 3.98631 3.04902 4.58527V5.4874C3.04902 6.08649 3.535 6.57248 4.1341 6.57248H15.8659C16.4648 6.57228 16.951 6.08638 16.951 5.4874V4.58527C16.9509 3.98644 16.4647 3.50038 15.8659 3.50019H4.1341Z" fill="currentColor"></path><path d="M10 14.1V10.1M7.85 12.05L10 9.9L12.15 12.05" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>`
			},
			"pin-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M9.96976 1.70572L13.1554 3.93629L10.9019 8.12317L11.5158 11.605L10.7192 12.7427L2.52767 7.00693L3.3243 5.86922L6.80612 5.25528L9.96976 1.70572Z" stroke="currentColor" stroke-linejoin="round"></path><path d="M6.05285 9.47511C6.27284 9.16094 6.70586 9.08458 7.02003 9.30457C7.3342 9.52455 7.41055 9.95757 7.19057 10.2717L3.98587 14.4708L3.21223 13.9291L6.05285 9.47511Z" fill="currentColor"></path></svg>`
			},
			"pin-fill": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="${strokeWidth}"><path d="M9.96976 1.70572L13.1554 3.93629L10.9019 8.12317L11.5158 11.605L10.7192 12.7427L2.52767 7.00693L3.3243 5.86922L6.80612 5.25528L9.96976 1.70572Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"></path><path d="M6.05285 9.47511C6.27284 9.16094 6.70586 9.08458 7.02003 9.30457C7.3342 9.52455 7.41055 9.95757 7.19057 10.2717L3.98587 14.4708L3.21223 13.9291L6.05285 9.47511Z" fill="currentColor"></path></svg>`
			},
			"flat-list-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${strokeWidth}"><path d="M6 3.5h7.5M6 8h7.5M6 12.5h7.5"></path><path d="M2.6 3.5h.01M2.6 8h.01M2.6 12.5h.01"></path></svg>`
			},
			"workspace-tree-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><path d="M14 12.05c0 .8-.65 1.45-1.46 1.45H3.46C2.65 13.5 2 12.85 2 12.05v-8.1c0-.8.65-1.45 1.46-1.45h2.4c.49 0 .94.24 1.21.65l.5.73c.27.4.73.65 1.21.65h3.76c.8 0 1.46.65 1.46 1.45v6.02Z"></path><path d="M8.7 8.1v3M11.2 8.1v3"></path></svg>`
			},
			"chevrons-up-down-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><path d="m5.1 6 2.9-2.9L10.9 6"></path><path d="m5.1 10 2.9 2.9 2.9-2.9"></path></svg>`
			},
			"drag-handle-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${strokeWidth}"><path d="M4 5h8M4 8h8M4 11h8"></path></svg>`
			},
			"archive-off-outline": {
				size: 16,
				svg: (strokeWidth) => strokeWidth === 1.3 ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><mask id="dsw-icon-archive-off-outline-medium-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><rect x="0" y="0" width="16" height="16" fill="white" stroke="none"></rect><path d="m2.2 1.3 11.6 12.8" stroke="black" stroke-width="4.3"></path></mask><g mask="url(#dsw-icon-archive-off-outline-medium-mask)"><rect x="1.9" y="2.1" width="12.2" height="3.4" rx="1.1"></rect><path d="M2.95 5.7v4.8a2.9 2.9 0 0 0 2.9 2.9h4.3a2.9 2.9 0 0 0 2.9-2.9V5.7"></path></g><path d="m2.2 1.3 11.6 12.8"></path></svg>` : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><mask id="dsw-icon-archive-off-outline-regular-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><rect x="0" y="0" width="16" height="16" fill="white" stroke="none"></rect><path d="m2.2 1.3 11.6 12.8" stroke="black" stroke-width="4"></path></mask><g mask="url(#dsw-icon-archive-off-outline-regular-mask)"><rect x="1.9" y="2.1" width="12.2" height="3.4" rx="1.1"></rect><path d="M2.95 5.7v4.8a2.9 2.9 0 0 0 2.9 2.9h4.3a2.9 2.9 0 0 0 2.9-2.9V5.7"></path></g><path d="m2.2 1.3 11.6 12.8"></path></svg>`
			},
			"archive-check-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><rect x="1.9" y="2.1" width="12.2" height="3.4" rx="1.1"></rect><path d="M2.95 5.7v4.8a2.9 2.9 0 0 0 2.9 2.9h4.3a2.9 2.9 0 0 0 2.9-2.9V5.7"></path><path d="m6 9.35 1.4 1.4 2.6-2.6"></path></svg>`
			},
			"sliders-two-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${strokeWidth}"><path d="M2.3 5h5.85M12.05 5h1.65"></path><circle cx="9.95" cy="5" r="1.45"></circle><path d="M2.3 11h1.65M7.85 11h5.85"></path><circle cx="5.75" cy="11" r="1.45"></circle></svg>`
			},
			"microphone-outline": {
				size: 16,
				svg: (strokeWidth) => strokeWidth === 1.3 ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${strokeWidth}"><rect x="5.15" y="1.65" width="5.7" height="8.7" rx="2.85"></rect><path d="M2.35 8.675C3.075 11.3 5.2 13.125 8 13.125C10.8 13.125 12.925 11.3 13.65 8.675M8 13.125V15"></path></svg>` : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${strokeWidth}"><rect x="5" y="1.5" width="6" height="9" rx="3"></rect><path d="M2.35 8.675C3.075 11.3 5.2 13.125 8 13.125C10.8 13.125 12.925 11.3 13.65 8.675M8 13.125V15"></path></svg>`
			},
			"apps-add-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${strokeWidth}"><rect x="2.25" y="2.25" width="4" height="4" rx="1"></rect><rect x="2.25" y="9.75" width="4" height="4" rx="1"></rect><rect x="9.75" y="9.75" width="4" height="4" rx="1"></rect><path d="M11.75 1.75v5M9.25 4.25h5"></path></svg>`
			},
			"apps-add-compact-outline": {
				size: 16,
				svg: (strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${strokeWidth}"><rect x="2.75" y="2.75" width="4" height="4" rx="1"></rect><rect x="2.75" y="9.25" width="4" height="4" rx="1"></rect><rect x="9.25" y="9.25" width="4" height="4" rx="1"></rect><path d="M11.25 2.25v5M8.75 4.75h5"></path></svg>`
			}
		};
		const STROKES = {
			regular: 1,
			medium: ICON_MEDIUM_STROKE
		};
		/**
		* Name the sprite symbol that carries one glyph weight.
		* @param glyph - glyph key in {@link ICON_ARTWORK}.
		* @param weight - stroke weight.
		* @returns the `dsw-icon-<glyph>-<weight>` element id.
		*/
		function iconSymbolId(glyph, weight) {
			return `dsw-icon-${glyph}-${weight}`;
		}
		Object.freeze(Object.fromEntries(Object.entries(ICON_ARTWORK).flatMap(([glyph, artwork]) => Object.keys(STROKES).map((weight) => [iconSymbolId(glyph, weight), artwork.svg(STROKES[weight])]))));
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/icons/index.tsx
		/**
		* Shared current-color product icons. Names identify the glyph and weight;
		* rendered size remains a prop instead of part of the component name. Each
		* icon references its `dsw-icon-<glyph>-<weight>` symbol in the document icon
		* sprite that ui-theme maintains, so a theme can replace the artwork without
		* touching callers and the artwork inherits `currentColor` and CSS variables.
		*/
		function productIcon(glyph, weight) {
			const { size: defaultSize, aspect: [width, height] = [1, 1] } = ICON_ARTWORK[glyph];
			const id = iconSymbolId(glyph, weight);
			return ({ size = defaultSize, className }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size * width / height,
				height: size,
				className,
				"data-icon": id,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("use", { href: `#${id}` })
			});
		}
		productIcon("new-chat-outline", "regular");
		productIcon("new-chat-outline", "medium");
		productIcon("search-outline", "regular");
		productIcon("search-outline", "medium");
		productIcon("globe-outline", "regular");
		productIcon("globe-outline", "medium");
		productIcon("settings-outline", "regular");
		productIcon("settings-outline", "medium");
		productIcon("panel-left-outline", "regular");
		productIcon("panel-left-outline", "medium");
		productIcon("ellipsis-outline", "regular");
		productIcon("ellipsis-outline", "medium");
		productIcon("plus-outline", "regular");
		productIcon("plus-outline", "medium");
		/** Regular one-pixel IconCheckOutline artwork. */
		const IconCheckOutlineRegular = productIcon("check-outline", "regular");
		productIcon("check-outline", "medium");
		productIcon("branch-outline", "regular");
		productIcon("branch-outline", "medium");
		productIcon("chevron-down-outline", "regular");
		productIcon("chevron-down-outline", "medium");
		productIcon("chevron-left-outline", "regular");
		productIcon("chevron-left-outline", "medium");
		productIcon("chevron-right-outline", "regular");
		productIcon("chevron-right-outline", "medium");
		productIcon("triangle-right-fill", "regular");
		productIcon("triangle-right-fill", "medium");
		productIcon("chevron-up-outline", "regular");
		productIcon("chevron-up-outline", "medium");
		/** Regular one-pixel IconCloseOutline artwork. */
		const IconCloseOutlineRegular = productIcon("close-outline", "regular");
		productIcon("close-outline", "medium");
		productIcon("close-fill", "regular");
		productIcon("close-fill", "medium");
		productIcon("close-circle-fill", "regular");
		productIcon("close-circle-fill", "medium");
		productIcon("copy-outline", "regular");
		productIcon("copy-outline", "medium");
		productIcon("refresh-outline", "regular");
		productIcon("refresh-outline", "medium");
		productIcon("like-outline", "regular");
		productIcon("like-outline", "medium");
		productIcon("like-fill", "regular");
		productIcon("like-fill", "medium");
		productIcon("dislike-outline", "regular");
		productIcon("dislike-outline", "medium");
		productIcon("dislike-fill", "regular");
		productIcon("dislike-fill", "medium");
		productIcon("share-outline", "regular");
		productIcon("share-outline", "medium");
		productIcon("deliver-doc", "regular");
		productIcon("deliver-doc", "medium");
		productIcon("edit-outline", "regular");
		productIcon("edit-outline", "medium");
		productIcon("think-outline", "regular");
		productIcon("think-outline", "medium");
		productIcon("agent-preset-outline", "regular");
		productIcon("agent-preset-outline", "medium");
		productIcon("browse-outline", "regular");
		productIcon("browse-outline", "medium");
		productIcon("context-injection-outline", "regular");
		productIcon("context-injection-outline", "medium");
		productIcon("link-outline", "regular");
		productIcon("link-outline", "medium");
		productIcon("right-up-outline", "regular");
		productIcon("right-up-outline", "medium");
		productIcon("enhance-outline", "regular");
		productIcon("enhance-outline", "medium");
		productIcon("trash-outline", "regular");
		productIcon("trash-outline", "medium");
		productIcon("warning-outline", "regular");
		productIcon("warning-outline", "medium");
		productIcon("check-circle-fill", "regular");
		productIcon("check-circle-fill", "medium");
		productIcon("warning-triangle-outline", "regular");
		productIcon("warning-triangle-outline", "medium");
		productIcon("user-outline", "regular");
		productIcon("user-outline", "medium");
		productIcon("users-outline", "regular");
		productIcon("users-outline", "medium");
		productIcon("paper-plane-outline", "regular");
		productIcon("paper-plane-outline", "medium");
		productIcon("stop-fill", "regular");
		productIcon("stop-fill", "medium");
		productIcon("paperclip-outline", "regular");
		productIcon("paperclip-outline", "medium");
		productIcon("loading-outline", "regular");
		productIcon("loading-outline", "medium");
		productIcon("download-outline", "regular");
		productIcon("download-outline", "medium");
		productIcon("play-outline", "regular");
		productIcon("play-outline", "medium");
		productIcon("pause-outline", "regular");
		productIcon("pause-outline", "medium");
		productIcon("fullscreen-outline", "regular");
		productIcon("fullscreen-outline", "medium");
		productIcon("code-outline", "regular");
		productIcon("code-outline", "medium");
		productIcon("cordis-plugin-outline", "regular");
		productIcon("cordis-plugin-outline", "medium");
		productIcon("api-outline", "regular");
		productIcon("api-outline", "medium");
		productIcon("personalization-outline", "regular");
		productIcon("personalization-outline", "medium");
		productIcon("project-add-outline", "regular");
		productIcon("project-add-outline", "medium");
		productIcon("folder-open-outline", "regular");
		productIcon("folder-open-outline", "medium");
		productIcon("folder-open", "regular");
		productIcon("folder-open", "medium");
		productIcon("folder-close", "regular");
		productIcon("folder-close", "medium");
		productIcon("tree-corner", "regular");
		productIcon("tree-corner", "medium");
		productIcon("light-outline", "regular");
		productIcon("light-outline", "medium");
		productIcon("dark-outline", "regular");
		productIcon("dark-outline", "medium");
		productIcon("followsystem-outline", "regular");
		productIcon("followsystem-outline", "medium");
		productIcon("data-outline", "regular");
		productIcon("data-outline", "medium");
		productIcon("database-outline", "regular");
		productIcon("database-outline", "medium");
		productIcon("clock-outline", "regular");
		productIcon("clock-outline", "medium");
		productIcon("gauge-outline", "regular");
		productIcon("gauge-outline", "medium");
		productIcon("send-outline", "regular");
		productIcon("send-outline", "medium");
		productIcon("queue-outline", "regular");
		productIcon("queue-outline", "medium");
		productIcon("checklist-outline", "regular");
		productIcon("checklist-outline", "medium");
		productIcon("list-pen-outline", "regular");
		productIcon("list-pen-outline", "medium");
		productIcon("goal-outline", "regular");
		productIcon("goal-outline", "medium");
		productIcon("sparkle", "regular");
		productIcon("sparkle", "medium");
		productIcon("inspect-outline", "regular");
		productIcon("inspect-outline", "medium");
		productIcon("skill-outline", "regular");
		productIcon("skill-outline", "medium");
		productIcon("question-outline", "regular");
		productIcon("question-outline", "medium");
		productIcon("info-outline", "regular");
		productIcon("info-outline", "medium");
		productIcon("plugin-pinwheel-outline", "regular");
		productIcon("plugin-pinwheel-outline", "medium");
		productIcon("alarm-clock-outline", "regular");
		productIcon("alarm-clock-outline", "medium");
		productIcon("archive-outline", "regular");
		productIcon("archive-outline", "medium");
		productIcon("wrap-lines-outline", "regular");
		productIcon("wrap-lines-outline", "medium");
		productIcon("nowrap-fill", "regular");
		productIcon("nowrap-fill", "medium");
		productIcon("wrap-fill", "regular");
		productIcon("wrap-fill", "medium");
		productIcon("compare-split-outline", "regular");
		productIcon("compare-split-outline", "medium");
		productIcon("plan-outline", "regular");
		productIcon("plan-outline", "medium");
		productIcon("compact-outline", "regular");
		productIcon("compact-outline", "medium");
		productIcon("shield-outline", "regular");
		productIcon("shield-outline", "medium");
		productIcon("check-circle-outline", "regular");
		productIcon("check-circle-outline", "medium");
		productIcon("unarchive-outline", "regular");
		productIcon("unarchive-outline", "medium");
		productIcon("pin-outline", "regular");
		productIcon("pin-outline", "medium");
		productIcon("pin-fill", "regular");
		productIcon("pin-fill", "medium");
		productIcon("flat-list-outline", "regular");
		productIcon("flat-list-outline", "medium");
		productIcon("workspace-tree-outline", "regular");
		productIcon("workspace-tree-outline", "medium");
		productIcon("chevrons-up-down-outline", "regular");
		productIcon("chevrons-up-down-outline", "medium");
		productIcon("drag-handle-outline", "regular");
		productIcon("drag-handle-outline", "medium");
		productIcon("archive-off-outline", "regular");
		productIcon("archive-off-outline", "medium");
		productIcon("archive-check-outline", "regular");
		productIcon("archive-check-outline", "medium");
		productIcon("sliders-two-outline", "regular");
		productIcon("sliders-two-outline", "medium");
		productIcon("microphone-outline", "regular");
		productIcon("microphone-outline", "medium");
		function appsAddIcon(weight) {
			const Wide = productIcon("apps-add-outline", weight);
			const Compact = productIcon("apps-add-compact-outline", weight);
			return ({ compact = false, ...props }) => compact ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Compact, { ...props }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Wide, { ...props });
		}
		appsAddIcon("regular");
		appsAddIcon("medium");
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/overlay-top-margin.ts
		/** Shared viewport inset for overlays, derived from the desktop frame's reserved top strip. */
		/**
		* Resolve the top margin an overlay keeps from the viewport edge.
		* @param min - the overlay's own viewport margin in px, used as the floor.
		* @param anchor - the overlay's anchor rect in viewport coordinates. While the anchor's top edge is inside the
		* viewport, the margin never exceeds `anchor.bottom + gap`, so an overlay opened from a control inside the top strip
		* stays next to it.
		* @param gap - the distance the overlay keeps below `anchor`.
		* @returns the frame clearance plus 20px (20px in fullscreen), capped by a visible `anchor`, but never below `min`.
		*/
		function overlayTopMargin(min, anchor, gap = 0) {
			const root = document.documentElement;
			const clearance = Number.parseFloat(getComputedStyle(root).getPropertyValue("--dsh-frame-top-clearance"));
			if (Number.isNaN(clearance)) return min;
			const cap = anchor !== void 0 && anchor.top >= 0 ? anchor.bottom + gap : Number.POSITIVE_INFINITY;
			return Math.max(min, Math.min((root.hasAttribute("data-fullscreen") ? 0 : clearance) + 20, cap));
		}
		/**
		* Delay a pointer-dismissed popup's close so the pointer can cross the gap
		* between anchor and popup. A pending close is dropped on unmount.
		* @param close - runs when the grace elapses with no re-entry; read at fire
		* time, so callers may pass a fresh closure each render.
		* @returns the {@link PointerGrace} handle.
		*/
		function usePointerGrace(close) {
			const timerRef = (0, react.useRef)(null);
			const closeRef = (0, react.useRef)(close);
			closeRef.current = close;
			const cancel = (0, react.useCallback)(() => {
				if (timerRef.current === null) return;
				clearTimeout(timerRef.current);
				timerRef.current = null;
			}, []);
			const arm = (0, react.useCallback)(() => {
				cancel();
				timerRef.current = setTimeout(() => {
					timerRef.current = null;
					closeRef.current();
				}, 200);
			}, [cancel]);
			(0, react.useEffect)(() => cancel, [cancel]);
			return {
				arm,
				cancel
			};
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/keyboard-composition.ts
		/** Composition lifetime for local keyboard handlers, including a late closing keydown. */
		/**
		* Observe composition until its closing key is released or consumed.
		* @param document - document whose input events belong to the caller.
		* @returns an event guard and a disposer for all listeners.
		*/
		function observeComposition(document) {
			let composing = false;
			let ended = false;
			const start = () => {
				composing = true;
			};
			const end = () => {
				composing = false;
				ended = true;
			};
			const release = () => {
				ended = false;
			};
			const blur = () => {
				composing = false;
				ended = false;
			};
			document.addEventListener("compositionstart", start, true);
			document.addEventListener("compositionend", end, true);
			document.addEventListener("keyup", release, true);
			document.defaultView?.addEventListener("blur", blur);
			return {
				guards: (event) => {
					const guarded = composing || ended || event.isComposing || event.keyCode === 229;
					ended = false;
					return guarded;
				},
				dispose: () => {
					document.removeEventListener("compositionstart", start, true);
					document.removeEventListener("compositionend", end, true);
					document.removeEventListener("keyup", release, true);
					document.defaultView?.removeEventListener("blur", blur);
				}
			};
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/focus.ts
		/** Mobile-device detection and automatic focus presentation. */
		const releases = /* @__PURE__ */ new WeakMap();
		const navigationKeys = new Set([
			"Tab",
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight",
			"Home",
			"End"
		]);
		/**
		* Focus an automatic destination without a focus outline until keyboard navigation or blur.
		* The theme suppresses outlines while data-dsh-automatic-focus is present; borders and shadows remain intact.
		* Tab and directional navigation restore normal focus styling.
		* @param element - control or container receiving automatic focus.
		* @param options - browser focus options, including scroll preservation.
		*/
		function focusWithoutRing(element, options) {
			releases.get(element)?.();
			const release = () => {
				element.removeAttribute("data-dsh-automatic-focus");
				element.removeEventListener("blur", release);
				element.removeEventListener("keydown", navigate, true);
				releases.delete(element);
			};
			const navigate = (event) => {
				if (!event.isComposing && !event.ctrlKey && !event.altKey && !event.metaKey && navigationKeys.has(event.key)) release();
			};
			releases.set(element, release);
			element.setAttribute("data-dsh-automatic-focus", "");
			element.addEventListener("blur", release);
			element.addEventListener("keydown", navigate, true);
			element.focus(options);
			if (!element.matches(":focus")) release();
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/useModalLayer.ts
		/** Shared modal keyboard ownership and focus lifetime. */
		const layers = /* @__PURE__ */ new WeakMap();
		/**
		* Whether an anchor belongs behind the current modal and must yield keyboard input.
		* @param anchor - local control owning the input handler.
		* @returns true when another modal owns the foreground.
		*/
		function isBehindModal(anchor) {
			if (anchor === null) return false;
			const top = layers.get(anchor.ownerDocument)?.at(-1);
			return top !== void 0 && !top.element.contains(anchor);
		}
		const focusable = "button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex=\"0\"]";
		/**
		* Give only the top modal Escape and Tab ownership, then restore its previous focus.
		* Automatic entry and return focus omit outlines; keyboard traversal retains its indicators.
		* Controls mounted with the dialog use data-modal-autofocus for initial focus;
		* React autoFocus runs before this layer can capture the invoking control.
		* Local menus handle their Escape during capture before this bubble listener.
		* @param dialog - mounted dialog element.
		* @param open - whether this layer is active.
		* @param onClose - top-layer Escape or application close action.
		*/
		function useModalLayer(dialog, open, onClose) {
			const close = (0, react.useRef)(onClose);
			close.current = onClose;
			(0, react.useLayoutEffect)(() => {
				const element = dialog.current;
				if (!open || element === null) return;
				const document = element.ownerDocument;
				const composition = observeComposition(document);
				const previous = document.activeElement;
				const stack = layers.get(document) ?? [];
				layers.set(document, stack);
				const layer = {
					element,
					close: () => {
						close.current();
					}
				};
				stack.push(layer);
				const initial = element.querySelector("[data-modal-autofocus]") ?? element.querySelector(focusable) ?? element;
				if (!element.contains(document.activeElement)) focusWithoutRing(initial);
				const keydown = (event) => {
					const composing = composition.guards(event);
					if (stack.at(-1) !== layer || event.defaultPrevented || composing || event.ctrlKey || event.altKey || event.metaKey) return;
					if (event.key === "Escape" && !event.shiftKey) {
						event.preventDefault();
						if (!event.repeat) close.current();
					}
					if (event.key !== "Tab") return;
					if (document.activeElement?.closest("[role=\"menu\"]")) return;
					const items = [...element.querySelectorAll(focusable)].filter((item) => !item.closest("[inert], [hidden]"));
					const first = items[0] ?? element;
					const last = items.at(-1) ?? element;
					const atEdge = event.shiftKey ? document.activeElement === first : document.activeElement === last;
					if (document.activeElement === element || !element.contains(document.activeElement) || atEdge) {
						event.preventDefault();
						(event.shiftKey ? last : first).focus();
					}
				};
				document.addEventListener("keydown", keydown);
				return () => {
					composition.dispose();
					const wasTop = stack.at(-1) === layer;
					stack.splice(stack.indexOf(layer), 1);
					document.removeEventListener("keydown", keydown);
					if (stack.length === 0) layers.delete(document);
					if (wasTop) {
						const target = previous instanceof HTMLElement && previous.isConnected ? previous : stack.at(-1)?.element;
						if (target !== void 0) focusWithoutRing(target);
					}
				};
			}, [dialog, open]);
		}
		//#endregion
		//#region bundled module
		const css$7 = ".KElhVa_keys{color:var(--dsw-alias-label-tertiary);white-space:nowrap;flex:none;align-items:center;gap:3px;font-size:12px;line-height:16px;display:inline-flex}.KElhVa_key{box-sizing:border-box;font:inherit;justify-content:center;align-items:center;display:inline-flex}.KElhVa_tooltip{color:inherit;gap:2px;font-size:11px;line-height:14px}.KElhVa_tooltip .KElhVa_key{background:var(--dsw-alias-tooltip-key-bg);border:0;border-radius:4px;min-width:16px;height:16px;padding:0 2px}.KElhVa_separator{font:inherit}.KElhVa_joined{box-sizing:border-box;background:var(--dsw-alias-tooltip-key-bg);border-radius:4px;height:16px;padding:0 4px}.KElhVa_joined .KElhVa_key{background:0 0;border:0;min-width:0;height:auto;padding:0}";
		const tagId$7 = "@deepseek-ai/dsh-long-task/ShortcutKeys.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$7) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$7;
			tag.textContent = css$7;
			document.head.appendChild(tag);
		}
		var ShortcutKeys_module_css_default = {
			"joined": "KElhVa_joined",
			"key": "KElhVa_key",
			"keys": "KElhVa_keys",
			"separator": "KElhVa_separator",
			"tooltip": "KElhVa_tooltip"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/ShortcutKeys.tsx
		/** Shared shortcut keycaps; callers supply the effective platform presentation. */
		/**
		* Render one command's keycaps without owning binding defaults or localized copy.
		* @param props - effective key labels, presentation variant and optional interaction styling.
		* @returns unboxed keys by default, or tooltip keycaps with plus-separated combinations grouped together.
		*/
		function ShortcutKeys({ keys, variant = "plain", className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: clsx(ShortcutKeys_module_css_default.keys, variant === "tooltip" && ShortcutKeys_module_css_default.tooltip, variant === "tooltip" && keys.includes("+") && ShortcutKeys_module_css_default.joined, className),
				children: keys.map((key, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
					className: key === "+" ? ShortcutKeys_module_css_default.separator : ShortcutKeys_module_css_default.key,
					children: key
				}, index))
			});
		}
		//#endregion
		//#region bundled module
		const css$6 = "._41NDGG_surface,._41NDGG_backing{border-radius:var(--dsw-radius-lg)}._41NDGG_compact{border-radius:var(--dsw-radius-md)}:where(._41NDGG_surface){position:relative}._41NDGG_surface{anchor-name:var(--dsh-menu-anchor);isolation:isolate}._41NDGG_material{z-index:-1;border-radius:inherit;background:var(--dsw-menu-surface-fill);backdrop-filter:var(--dsw-menu-backdrop-filter);pointer-events:none;position:absolute;inset:0}._41NDGG_backing{display:none}html[data-platform=darwin] ._41NDGG_backing{position-anchor:var(--dsh-menu-anchor);top:anchor(top);left:anchor(left);width:anchor-size(width, 0px);height:anchor-size(height, 0px);z-index:-1;background:var(--dsw-alias-bg-base);pointer-events:none;display:block;position:fixed}";
		const tagId$6 = "@deepseek-ai/dsh-long-task/MenuSurface.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$6) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$6;
			tag.textContent = css$6;
			document.head.appendChild(tag);
		}
		var MenuSurface_module_css_default = {
			"backing": "_41NDGG_backing",
			"compact": "_41NDGG_compact",
			"material": "_41NDGG_material",
			"surface": "_41NDGG_surface"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/MenuSurface.tsx
		/** Shared menu material and the macOS backing that lets Chromium blur transparent windows. */
		/**
		* Paint a menu and, on macOS, an opaque backing behind the page content within its bounds.
		* CSS anchors keep each backing aligned during placement, resizing, and nested-menu movement.
		* @param props - Div content and placement, and compact geometry.
		* @param ref - The visible menu div, excluding the non-interactive backing.
		* @returns Menu content plus a backing portal removed with the menu.
		*/
		const MenuSurface = (0, react.forwardRef)(function MenuSurface({ compact = false, className, style, children, ...props }, ref) {
			const id = (0, react.useId)();
			const backingRef = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				document.body.appendChild(backingRef.current);
			}, []);
			const anchorStyle = { "--dsh-menu-anchor": `--dsh-menu-${id.replaceAll(":", "")}` };
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				...props,
				ref,
				"data-menu-material": "translucent",
				className: clsx(MenuSurface_module_css_default.surface, compact && MenuSurface_module_css_default.compact, className),
				style: {
					...style,
					...anchorStyle
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: MenuSurface_module_css_default.material
				}), children]
			}), (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: backingRef,
				"aria-hidden": "true",
				"data-menu-backing": "",
				className: clsx(MenuSurface_module_css_default.backing, compact && MenuSurface_module_css_default.compact),
				style: {
					...anchorStyle,
					visibility: style?.visibility
				}
			}), document.body)] });
		});
		//#endregion
		//#region bundled module
		const css$5 = ".p71Q3q_root{display:inline-flex;position:relative}.p71Q3q_list,.p71Q3q_submenu{box-sizing:border-box;--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);border:0;flex-direction:column;gap:0;padding:4px;display:flex}.p71Q3q_list{z-index:100;min-width:144px;max-width:360px;position:absolute;top:calc(100% + 4px);left:0}.p71Q3q_portal{z-index:1100;position:fixed;top:auto;left:auto}.p71Q3q_sideTop{top:auto;bottom:calc(100% + 4px)}.p71Q3q_alignEnd{left:auto;right:0}.p71Q3q_scrollable{max-height:calc(100vh - 12px - max(12px, var(--dsh-frame-overlay-top,12px)))}.p71Q3q_viewport{flex-direction:column;min-height:0;display:flex}.p71Q3q_scrollable .p71Q3q_viewport{overflow-y:auto}.p71Q3q_footer{border-top:.5px solid var(--dsw-alias-border-l2);flex-direction:column;flex:none;margin-top:3px;padding-top:3px;display:flex}.p71Q3q_itemWrap{position:relative}.p71Q3q_item{border-radius:var(--dsw-radius-md);cursor:pointer;width:100%;min-height:34px;color:var(--dsw-alias-label-primary);text-align:left;background:0 0;border:none;align-items:center;gap:6px;padding:6px 8px;font-size:13px;line-height:20px;display:flex}@media (hover:hover){.p71Q3q_item:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}.p71Q3q_item:focus-visible:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);outline:none}.p71Q3q_denseList .p71Q3q_item{min-height:30px;padding-block:4px}.p71Q3q_denseList .p71Q3q_label{padding-block:3px}.p71Q3q_list.p71Q3q_compactList,.p71Q3q_submenu.p71Q3q_compactList{min-width:156px;padding:4px}.p71Q3q_compactList .p71Q3q_item{border-radius:var(--dsw-radius-sm);gap:5px;min-height:24px;padding:2px 6px;font-size:11px;line-height:17px}.p71Q3q_compactList .p71Q3q_itemIcon{width:12px;height:12px}.p71Q3q_compactList .p71Q3q_separator{margin:2px}.p71Q3q_compactList .p71Q3q_label{padding:3px 6px;font-size:10px;line-height:15px}.p71Q3q_item:disabled{opacity:.4;cursor:not-allowed}.p71Q3q_itemIcon{width:14px;height:14px;color:var(--dsw-alias-menu-icon);flex:none;justify-content:center;align-items:center;display:inline-flex}.p71Q3q_itemIcon svg,.p71Q3q_check{width:14px;height:14px}.p71Q3q_compactList .p71Q3q_itemIcon svg,.p71Q3q_compactList .p71Q3q_check{width:12px;height:12px}.p71Q3q_itemLabel{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.p71Q3q_shortcut{flex:none;margin-inline-start:auto}.p71Q3q_shortcut .p71Q3q_shortcutKeys{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}@media (pointer:coarse){html:not([data-input-modality=keyboard]) .p71Q3q_shortcut{display:none}}.p71Q3q_check{color:var(--dsw-alias-label-primary);flex:none}.p71Q3q_selected{background:0 0}.p71Q3q_selectedFill{background:var(--dsw-alias-interactive-bg-hover)}.p71Q3q_danger,.p71Q3q_danger .p71Q3q_itemIcon{color:var(--dsw-alias-state-error-primary)}@media (hover:hover){.p71Q3q_danger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}}.p71Q3q_danger:focus-visible:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger);outline:none}.p71Q3q_label{color:var(--dsw-alias-label-tertiary);padding:6px 8px;font-size:11px;line-height:15px}.p71Q3q_separator{background:var(--dsw-alias-border-l2);height:.5px;margin:3px 2px}.p71Q3q_separator+.p71Q3q_separator,.p71Q3q_separator+.p71Q3q_itemWrap>.p71Q3q_separator:first-child,.p71Q3q_itemWrap:first-child>.p71Q3q_separator:first-child{display:none}.p71Q3q_submenu{z-index:101;min-width:163px;position:absolute;top:auto;bottom:-4px;left:calc(100% + 10px)}.p71Q3q_submenu:before{content:\"\";width:10px;position:absolute;top:0;bottom:0;left:-10px}";
		const tagId$5 = "@deepseek-ai/dsh-long-task/Menu.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$5) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$5;
			tag.textContent = css$5;
			document.head.appendChild(tag);
		}
		var Menu_module_css_default = {
			"alignEnd": "p71Q3q_alignEnd",
			"check": "p71Q3q_check",
			"compactList": "p71Q3q_compactList",
			"danger": "p71Q3q_danger",
			"denseList": "p71Q3q_denseList",
			"footer": "p71Q3q_footer",
			"item": "p71Q3q_item",
			"itemIcon": "p71Q3q_itemIcon",
			"itemLabel": "p71Q3q_itemLabel",
			"itemWrap": "p71Q3q_itemWrap",
			"label": "p71Q3q_label",
			"list": "p71Q3q_list",
			"portal": "p71Q3q_portal",
			"root": "p71Q3q_root",
			"scrollable": "p71Q3q_scrollable",
			"selected": "p71Q3q_selected",
			"selectedFill": "p71Q3q_selectedFill",
			"separator": "p71Q3q_separator",
			"shortcut": "p71Q3q_shortcut",
			"shortcutKeys": "p71Q3q_shortcutKeys",
			"sideTop": "p71Q3q_sideTop",
			"submenu": "p71Q3q_submenu",
			"viewport": "p71Q3q_viewport"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/Menu.tsx
		function isSeparator(entry) {
			return "type" in entry && entry.type === "separator";
		}
		function isLabel(entry) {
			return "type" in entry && entry.type === "label";
		}
		/** Unplaced portal list: hidden but laid out at a fixed origin so offsetWidth/offsetHeight are real. */
		const MEASURE_STYLE = {
			visibility: "hidden",
			left: 0,
			top: 0
		};
		/**
		* Render an anchored dropdown menu. While the list is open its keys mirror the
		* composer's: Tab settles the focused row — from the trigger, Tab enters the
		* list instead — and Escape or Shift+Tab close it and return focus to the
		* anchor's first button, and selecting a row does the same — the rows unmount
		* with the list. Only a keyboard on the trigger or inside the list is
		* intercepted; Tab presses elsewhere on the page stay the browser's.
		* @param props.autoFocus - focus the first item on open; the arrow keys walk the list either way.
		* @param props.open - whether the list is showing (owner-controlled).
		* @param props.anchor - the trigger element (rendered in place).
		* @param props.items - selectable data rows and optional separators (default none; with no `children` either, the list is empty).
		* @param props.selectedId - row shown as selected.
		* @param props.selectedIds - rows shown as selected when a menu contains independent option groups.
		* @param props.onSelect - data-row activation callback (not called for disabled rows or submenu parents that only open children).
		* @param props.onClose - invoked on outside click, Escape, or a window blur
		* that moved focus into an iframe (the only signal a pointerdown inside a
		* cross-origin iframe leaves).
		* @param props.align - list alignment against the anchor (default 'start').
		* @param props.side - open below (`bottom`, default) or above (`top`) the anchor.
		* @param props.portal - render the list into document.body, fixed-positioned
		* from the anchor rect (follows movement and resizing while open). Use when an
		* ancestor's overflow clipping would crop the in-place list; default false
		* keeps the pure-CSS in-place behavior.
		* @param props.closeOnPointerLeave - close the list once the pointer has left
		* both trigger and list for the pointer grace (default false keeps it open
		* until outside click/Escape/selection). The grace makes the 4px trigger->list
		* gap and a brief overshoot survivable; coming back cancels the close.
		* @param props.dense - reduce vertical row spacing without changing the standard typography or card width.
		* @param props.compact - use reduced menu typography and spacing.
		* @param props.getAnchorRect - portal mode only: supply the anchor rect
		* directly (e.g. from a host-owned trigger button) instead of measuring the
		* Menu's own wrapper span. Required when the wrapper isn't itself laid out at
		* the trigger (render-prop anchors, effect-positioned proxies — measuring the
		* wrapper there races the host's layout effects). Called on open, each animation
		* frame, and scroll/resize; return null to skip placement for that frame.
		* @param props.minWidthFromAnchor - in portal mode, keep the menu at least as wide as its anchor, bounded by viewport margins.
		* @param props.footer - rows pinned below the scrolling items area, separated
		* by a hairline; they stay visible while the items above scroll.
		* @param props.children - component rows rendered after `items` in the same
		* list, each a `role="menuitem"` button such as {@link MenuItemButton}; they
		* share the keyboard walk, the submenu exclusivity, and the post-selection
		* focus return.
		* @param props.selection - how a selected row is marked: a trailing check
		* (`'check'`, default — figma .Menu_cell) or the hover fill held on the row
		* with no check (`'fill'`, for icon-labelled rows where a trailing glyph
		* crowds the cell).
		* @param props.className - extra class on the anchor wrapper span.
		* @param props.listClassName - extra class on the dropdown card itself; the
		* only style hook that reaches a portaled list, which renders under
		* document.body outside the owner's DOM subtree.
		* @returns anchor wrapper with the conditional list.
		*/
		function Menu({ open, anchor, items = [], children, selectedId, selectedIds, onSelect, onClose, align = "start", side = "bottom", portal = false, closeOnPointerLeave = false, dense = false, compact = false, autoFocus = false, selection = "check", getAnchorRect, minWidthFromAnchor = false, footer, className, listClassName }) {
			const rootRef = (0, react.useRef)(null);
			const listRef = (0, react.useRef)(null);
			/** Index the arrow walk last focused, the resume point when focus left the rows. */
			const walkIndex = (0, react.useRef)(null);
			/**
			* The control that had the keyboard when this menu opened — its own trigger,
			* which an anchor that wraps several controls (a split button) would not be
			* able to name by position.
			*/
			const triggerRef = (0, react.useRef)(null);
			const selectingWithTab = (0, react.useRef)(false);
			/**
			* Hand the keyboard back to the trigger that opened the menu — or, when the
			* anchor never held it, to the anchor's first button. Focus left on a removed
			* row otherwise falls to the page body, where the next Tab restarts from the
			* top of the page.
			* @param navigation - whether explicit keyboard traversal should retain its focus indicator.
			*/
			const refocusAnchor = (navigation = false) => {
				const trigger = triggerRef.current;
				const target = trigger !== null && document.contains(trigger) && !trigger.disabled ? trigger : rootRef.current?.querySelector("button:not(:disabled)");
				if (target == null) return;
				if (navigation) target.focus();
				else focusWithoutRing(target);
			};
			/**
			* Post-selection focus, for the paths where the rows unmount with the list.
			* A selection whose owner keeps the menu open is left alone, and so is an
			* owner that moved focus itself (a presented file card hands it to its
			* preview button): only a keyboard left on the closing list (or on the body
			* its removal produced) comes back to the trigger.
			*/
			const refocusAfterSelection = () => {
				const navigation = selectingWithTab.current;
				queueMicrotask(() => {
					if (openRef.current) return;
					const active = document.activeElement;
					if (active === null || active === document.body || listRef.current?.contains(active) === true) refocusAnchor(navigation);
				});
			};
			const openRef = (0, react.useRef)(open);
			openRef.current = open;
			const [openSubmenuId, setOpenSubmenuId] = (0, react.useState)(null);
			const [fixedPos, setFixedPos] = (0, react.useState)(null);
			const { arm: armClose, cancel: cancelClose } = usePointerGrace(onClose);
			(0, react.useLayoutEffect)(() => {
				if (!open || !portal) {
					setFixedPos(null);
					return;
				}
				const place = () => {
					let r;
					if (getAnchorRect !== void 0) r = getAnchorRect();
					else
 /* v8 ignore next 2 -- the ref is attached before the layout effect runs and the listeners die with it. */
					r = rootRef.current?.getBoundingClientRect() ?? null;
					if (r === null) return;
					const MARGIN = 12;
					const GAP = 4;
					const vw = window.innerWidth;
					const vh = window.innerHeight;
					const listEl = listRef.current;
					if (listEl !== null) {
						const minimum = minWidthFromAnchor ? `${Math.min(r.width, Math.max(0, vw - MARGIN * 2))}px` : "";
						if (listEl.style.minWidth !== minimum) listEl.style.minWidth = minimum;
					}
					const lw = listEl?.offsetWidth ?? 0;
					const lh = listEl?.offsetHeight ?? 0;
					let x;
					let y;
					if (side === "right") {
						x = r.right + GAP;
						y = r.top;
					} else if (align === "start") {
						x = r.left;
						y = side === "bottom" ? r.bottom + GAP : r.top - lh - GAP;
					} else {
						x = r.right - lw;
						y = side === "bottom" ? r.bottom + GAP : r.top - lh - GAP;
					}
					if (lw > 0) x = Math.min(Math.max(x, MARGIN), vw - lw - MARGIN);
					if (lh > 0) y = Math.min(Math.max(y, overlayTopMargin(MARGIN, r, GAP)), vh - lh - MARGIN);
					setFixedPos((current) => current?.left === x && current.top === y ? current : {
						left: x,
						top: y
					});
				};
				place();
				const track = () => {
					place();
					frame = requestAnimationFrame(track);
				};
				let frame = requestAnimationFrame(track);
				window.addEventListener("scroll", place, true);
				window.addEventListener("resize", place);
				return () => {
					cancelAnimationFrame(frame);
					window.removeEventListener("scroll", place, true);
					window.removeEventListener("resize", place);
				};
			}, [
				open,
				portal,
				align,
				side,
				getAnchorRect,
				minWidthFromAnchor
			]);
			(0, react.useEffect)(() => {
				if (!open) {
					triggerRef.current = null;
					return;
				}
				const active = document.activeElement;
				triggerRef.current = active instanceof HTMLElement && rootRef.current?.contains(active) === true ? active : null;
			}, [open]);
			(0, react.useEffect)(() => {
				if (!open || !autoFocus) return;
				const first = listRef.current?.querySelector("button:not(:disabled)");
				walkIndex.current = first === void 0 || first === null ? null : 0;
				if (first != null) focusWithoutRing(first);
			}, [open, autoFocus]);
			(0, react.useEffect)(() => {
				if (!open) {
					setOpenSubmenuId(null);
					walkIndex.current = null;
					return;
				}
				const composition = observeComposition(document);
				const onPointerDown = (e) => {
					if (!(e.target instanceof Node)) return;
					if (rootRef.current?.contains(e.target) === true) return;
					if (listRef.current?.contains(e.target) === true) return;
					onClose();
				};
				const onKeyDown = (e) => {
					if (composition.guards(e) || isBehindModal(rootRef.current) || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
					const focused = document.activeElement;
					const insideList = listRef.current?.contains(focused) === true;
					const anchored = rootRef.current?.contains(focused) === true || insideList;
					if (e.key === "Escape" && !e.shiftKey) {
						e.preventDefault();
						if (e.repeat) return;
						onClose();
						if (anchored || autoFocus) refocusAnchor();
					}
					if (e.key === "Tab") {
						const list = listRef.current;
						if (list === null || !anchored) return;
						if (e.shiftKey) {
							e.preventDefault();
							onClose();
							refocusAnchor(true);
							return;
						}
						if (insideList) {
							if (focused instanceof Element && focused.getAttribute("role") === "menuitem") {
								e.preventDefault();
								selectingWithTab.current = true;
								try {
									focused.click();
								} finally {
									selectingWithTab.current = false;
								}
							}
							return;
						}
						const row = list.querySelector("button:not(:disabled)");
						if (row === null) return;
						e.preventDefault();
						row.focus();
						walkIndex.current = 0;
						return;
					}
					if (![
						"ArrowDown",
						"ArrowUp",
						"Home",
						"End"
					].includes(e.key)) return;
					const list = listRef.current;
					if (list === null || !anchored) return;
					const buttons = Array.from(list.querySelectorAll("button:not(:disabled)"));
					if (buttons.length === 0) return;
					const index = buttons.indexOf(focused);
					const from = index >= 0 ? index : walkIndex.current;
					const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : from === null ? e.key === "ArrowDown" ? 0 : buttons.length - 1 : (from + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
					e.preventDefault();
					walkIndex.current = next;
					buttons[next]?.focus();
				};
				const onWindowBlur = () => {
					if (document.activeElement instanceof HTMLIFrameElement) onClose();
				};
				document.addEventListener("pointerdown", onPointerDown);
				const onEscape = (event) => {
					if (event.key === "Escape") onKeyDown(event);
				};
				const onOtherKey = (event) => {
					if (event.key !== "Escape") onKeyDown(event);
				};
				document.addEventListener("keydown", onOtherKey);
				document.addEventListener("keydown", onEscape, true);
				window.addEventListener("blur", onWindowBlur);
				return () => {
					composition.dispose();
					document.removeEventListener("pointerdown", onPointerDown);
					document.removeEventListener("keydown", onOtherKey);
					document.removeEventListener("keydown", onEscape, true);
					window.removeEventListener("blur", onWindowBlur);
				};
			}, [
				open,
				onClose,
				autoFocus
			]);
			(0, react.useEffect)(() => {
				if (!open) cancelClose();
			}, [open, cancelClose]);
			const scrollable = !items.some((entry) => !isSeparator(entry) && !isLabel(entry) && entry.submenu !== void 0 && entry.submenu.length > 0);
			const renderEntry = (entry) => {
				if (isSeparator(entry)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: Menu_module_css_default.separator,
					role: "separator"
				}, entry.id);
				if (isLabel(entry)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: Menu_module_css_default.label,
					role: "presentation",
					children: entry.text
				}, entry.id);
				const hasSub = entry.submenu !== void 0 && entry.submenu.length > 0;
				const subOpen = hasSub && openSubmenuId === entry.id;
				const selected = entry.id === selectedId || selectedIds?.includes(entry.id) === true;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: Menu_module_css_default.itemWrap,
					onMouseEnter: hasSub ? () => {
						setOpenSubmenuId(entry.id);
					} : void 0,
					onMouseLeave: () => {
						setOpenSubmenuId(null);
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "menuitem",
						className: clsx(Menu_module_css_default.item, selected && (selection === "fill" ? Menu_module_css_default.selectedFill : Menu_module_css_default.selected), entry.danger === true && Menu_module_css_default.danger),
						disabled: entry.disabled,
						"aria-keyshortcuts": entry.shortcut?.aria,
						"aria-haspopup": hasSub ? "menu" : void 0,
						"aria-expanded": hasSub ? subOpen : void 0,
						onFocus: hasSub ? () => {
							setOpenSubmenuId(entry.id);
						} : void 0,
						onClick: () => {
							if (hasSub) {
								setOpenSubmenuId(entry.id);
								return;
							}
							onSelect?.(entry.id);
						},
						children: [
							entry.icon !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: Menu_module_css_default.itemIcon,
								children: entry.icon
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: Menu_module_css_default.itemLabel,
								children: entry.label
							}),
							entry.shortcut !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: Menu_module_css_default.shortcut,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ShortcutKeys, {
									keys: entry.shortcut.keys,
									className: Menu_module_css_default.shortcutKeys
								})
							}),
							selected && selection === "check" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheckOutlineRegular, { className: Menu_module_css_default.check })
						]
					}), subOpen && entry.submenu !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MenuSurface, {
						compact,
						className: clsx(Menu_module_css_default.submenu, compact && Menu_module_css_default.compactList),
						role: "menu",
						children: entry.submenu.map((sub) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitem",
							className: Menu_module_css_default.item,
							disabled: sub.disabled,
							"aria-keyshortcuts": sub.shortcut?.aria,
							onClick: () => {
								onSelect?.(sub.id);
								refocusAfterSelection();
							},
							children: [
								sub.icon !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: Menu_module_css_default.itemIcon,
									children: sub.icon
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: Menu_module_css_default.itemLabel,
									children: sub.label
								}),
								sub.shortcut !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: Menu_module_css_default.shortcut,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ShortcutKeys, {
										keys: sub.shortcut.keys,
										className: Menu_module_css_default.shortcutKeys
									})
								})
							]
						}, sub.id))
					})]
				}, entry.id);
			};
			const collapseSubmenuFrom = (e) => {
				const row = e.target instanceof Element ? e.target.closest("button[role=\"menuitem\"]") : null;
				if (row === null || row.getAttribute("aria-haspopup") === "menu") return;
				if (row.closest("[role=\"menu\"]") !== e.currentTarget) return;
				setOpenSubmenuId(null);
			};
			const list = open && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(MenuSurface, {
				compact,
				ref: listRef,
				className: clsx(Menu_module_css_default.list, listClassName, dense && Menu_module_css_default.denseList, compact && Menu_module_css_default.compactList, scrollable && Menu_module_css_default.scrollable, portal && Menu_module_css_default.portal, side === "top" && !portal && Menu_module_css_default.sideTop, align === "end" && !portal && Menu_module_css_default.alignEnd),
				style: portal ? fixedPos ?? MEASURE_STYLE : void 0,
				role: "menu",
				onClick: (e) => {
					e.stopPropagation();
					const row = e.target instanceof Element ? e.target.closest("button[role=\"menuitem\"]") : null;
					if (row !== null && row.getAttribute("aria-haspopup") !== "menu") refocusAfterSelection();
				},
				onMouseOver: collapseSubmenuFrom,
				onFocus: collapseSubmenuFrom,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: Menu_module_css_default.viewport,
					role: "presentation",
					children: [items.map(renderEntry), children]
				}), footer !== void 0 && footer.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: Menu_module_css_default.footer,
					role: "presentation",
					children: footer.map(renderEntry)
				})]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				ref: rootRef,
				className: clsx(Menu_module_css_default.root, className),
				onPointerEnter: closeOnPointerLeave ? cancelClose : void 0,
				onPointerLeave: closeOnPointerLeave ? () => {
					if (open) armClose();
				} : void 0,
				children: [anchor, portal ? list !== false && (0, react_dom.createPortal)(list, document.body) : list]
			});
		}
		//#endregion
		//#region bundled module
		const css$4 = ".mdCKUG_root{pointer-events:auto;z-index:1000;padding:max(24px, var(--dsh-frame-overlay-top,24px)) 24px;justify-content:center;align-items:center;display:flex;position:fixed;inset:0}.mdCKUG_mask{inset:var(--dsh-frame-chrome-top,0px) 0 0;backdrop-filter:var(--dsw-mask-blur);position:absolute}.mdCKUG_mask:after{content:\"\";background:var(--dsw-alias-bg-mask-1);animation:mdCKUG_modalEnter var(--ds-transition-duration) var(--ds-ease-in-out);position:absolute;inset:0}.mdCKUG_dialog{box-sizing:border-box;z-index:1;border-radius:var(--dsw-radius-panel);background:var(--dsw-alias-bg-layer-2);width:min(380px,100%);box-shadow:var(--dsw-elevation-prominent);animation:mdCKUG_modalEnter var(--ds-transition-duration) var(--ds-ease-in-out);border:0;flex-direction:column;gap:20px;padding:0 0 24px;display:flex;position:relative;overflow:hidden}@keyframes mdCKUG_modalEnter{0%{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.mdCKUG_mask:after,.mdCKUG_dialog{animation:none}}.mdCKUG_dialog:focus{outline:none}.mdCKUG_content{flex-direction:column;width:100%;display:flex}.mdCKUG_header{justify-content:space-between;align-items:center;gap:8px;padding:22px 14px 12px 24px;display:flex}.mdCKUG_title{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:500;line-height:24px}.mdCKUG_close{border-radius:var(--dsw-radius-sm);cursor:pointer;width:28px;height:28px;color:var(--dsw-alias-label-secondary);background:0 0;border:none;flex:none;justify-content:center;align-items:center;display:inline-flex}@media (hover:hover){.mdCKUG_close:hover{background:var(--dsw-alias-interactive-bg-hover)}}.mdCKUG_description{color:var(--dsw-alias-label-primary);margin:0;padding:0 24px;font-size:14px;font-weight:400;line-height:22px}.mdCKUG_body{flex-direction:column;min-width:0;margin-top:20px;padding:0 24px;display:flex}.mdCKUG_footer{justify-content:flex-end;align-items:center;gap:8px;padding:0 24px;display:flex}";
		const tagId$4 = "@deepseek-ai/dsh-long-task/Modal.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$4) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$4;
			tag.textContent = css$4;
			document.head.appendChild(tag);
		}
		var Modal_module_css_default = {
			"body": "mdCKUG_body",
			"close": "mdCKUG_close",
			"content": "mdCKUG_content",
			"description": "mdCKUG_description",
			"dialog": "mdCKUG_dialog",
			"footer": "mdCKUG_footer",
			"header": "mdCKUG_header",
			"mask": "mdCKUG_mask",
			"modalEnter": "mdCKUG_modalEnter",
			"root": "mdCKUG_root",
			"title": "mdCKUG_title"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/Modal.tsx
		/**
		* Render a centered, body-portaled modal over a blurred page mask.
		* @param props.open - whether the dialog is showing.
		* @param props.onClose - application close command, Escape, or mask click; while a menu is open inside the
		* dialog, Escape belongs to that menu first.
		* @param props.title - dialog heading (aria-label in every mode).
		* @param props.closeLabel - localized accessible close-button label.
		* @param props.description - optional supporting sentence under the title.
		* @param props.children - dialog body; mark its initial-focus control with
		* data-modal-autofocus instead of React autoFocus to preserve return focus.
		* @param props.footer - action row (Cancel / Create).
		* @param props.contentClassName - optional class for a scrollable content region.
		* @param props.backdropBlur - disable when the caller already blurs the page; defaults to true.
		* @param props.shortcutModal - command scope allowed by shortcut owners; unnamed
		* dialogs block application commands unless their owner allows the "other" scope.
		* @param props.headless - render children directly in the card (no default
		* header/close/body chrome); mask, card, Escape, and aria-label remain.
		* @param props.onKeyDownCapture - handle a nested dialog's keys before the document Escape listeners.
		* @returns null when closed; otherwise the overlay tree.
		*/
		function Modal({ open, onClose, title, closeLabel, description, children, footer, className, contentClassName, onKeyDownCapture, headless = false, backdropBlur = true, shortcutModal }) {
			const dialog = (0, react.useRef)(null);
			useModalLayer(dialog, open, onClose);
			if (!open) return null;
			return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: Modal_module_css_default.root,
				role: "presentation",
				onKeyDownCapture,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: Modal_module_css_default.mask,
					style: backdropBlur ? void 0 : { backdropFilter: "none" },
					"aria-hidden": "true",
					onClick: onClose
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: dialog,
					tabIndex: -1,
					"data-shortcut-modal": shortcutModal,
					className: clsx(Modal_module_css_default.dialog, className),
					role: "dialog",
					"aria-modal": "true",
					"aria-label": title,
					children: headless ? children : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: clsx(Modal_module_css_default.content, contentClassName),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: Modal_module_css_default.header,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
									className: Modal_module_css_default.title,
									children: title
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: Modal_module_css_default.close,
									"aria-label": closeLabel,
									onClick: onClose,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCloseOutlineRegular, { size: 14 })
								})]
							}),
							description !== void 0 && description !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: Modal_module_css_default.description,
								children: description
							}),
							children !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: Modal_module_css_default.body,
								children
							})
						]
					}), footer !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: Modal_module_css_default.footer,
						children: footer
					})] })
				})]
			}), document.body);
		}
		//#endregion
		//#region bundled module
		const css$3 = "._4waJsG_dot{flex:none;display:inline-block;position:relative}._4waJsG_dot:after{content:\"\";corner-shape:round;background:currentColor;border-radius:50%;position:absolute;inset:20%}._4waJsG_dot[data-state=done]{color:var(--dsw-alias-state-success-primary)}._4waJsG_dot[data-state=warning]{color:var(--dsw-alias-state-warn-primary)}._4waJsG_dot[data-state=error]{color:var(--dsw-alias-state-error-primary)}._4waJsG_dot[data-state=idle]{color:var(--dsw-alias-state-idle-primary)}._4waJsG_spinner{color:var(--dsw-alias-label-tertiary);flex:none}._4waJsG_spinnerMotion{transform-origin:50%;animation:1.5s linear infinite _4waJsG_dsh-state-dot-spin}._4waJsG_spinnerTrack,._4waJsG_spinnerArc{fill:none;stroke:currentColor;stroke-width:2px;stroke-linecap:round}._4waJsG_spinnerTrack{opacity:.25}._4waJsG_spinnerArc{stroke-dasharray:12 150;animation:1.5s ease-in-out infinite _4waJsG_dsh-state-dot-dash}@keyframes _4waJsG_dsh-state-dot-spin{to{transform:rotate(360deg)}}@keyframes _4waJsG_dsh-state-dot-dash{0%{stroke-dasharray:12 150;stroke-dashoffset:0}50%{stroke-dasharray:24 150;stroke-dashoffset:-6px}to{stroke-dasharray:12 150;stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){._4waJsG_spinnerMotion,._4waJsG_spinnerArc{animation:none}._4waJsG_spinnerArc{stroke-dasharray:18 150;stroke-dashoffset:-3px}}._4waJsG_step{box-sizing:border-box;corner-shape:round;border:1.5px solid var(--dsw-alias-label-tertiary);color:var(--dsw-alias-label-primary-foreground);border-radius:50%;flex:none;justify-content:center;align-items:center;display:inline-flex}._4waJsG_step[data-state=done]{border-color:var(--dsw-alias-state-success-primary);background:var(--dsw-alias-state-success-primary)}._4waJsG_step[data-state=error]{border-color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-state-error-primary)}._4waJsG_step[data-state=warning]{border-color:var(--dsw-alias-state-warn-primary)}";
		const tagId$3 = "@deepseek-ai/dsh-long-task/StateDot.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$3) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$3;
			tag.textContent = css$3;
			document.head.appendChild(tag);
		}
		var StateDot_module_css_default = {
			"dot": "_4waJsG_dot",
			"dsh-state-dot-dash": "_4waJsG_dsh-state-dot-dash",
			"dsh-state-dot-spin": "_4waJsG_dsh-state-dot-spin",
			"spinner": "_4waJsG_spinner",
			"spinnerArc": "_4waJsG_spinnerArc",
			"spinnerMotion": "_4waJsG_spinnerMotion",
			"spinnerTrack": "_4waJsG_spinnerTrack",
			"step": "_4waJsG_step"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/StateDot.tsx
		/**
		* Pin the loader's CSS animations to document time zero. A CSS animation starts
		* when its element is inserted and restarts when the element is moved or shown
		* again, so loaders started at different moments rotate out of phase; one shared
		* start time keeps every visible loader in step. Mount pins the first start; the
		* element's own `animationstart` listener pins each restart.
		* @param element - the mounted loader, or null on unmount.
		*/
		function syncSpinner(element) {
			if (element === null) return;
			pinSpinner(element);
			element.addEventListener("animationstart", () => {
				pinSpinner(element);
			});
		}
		/**
		* Set every CSS animation in the loader's subtree to start at document time zero.
		* @param element - the mounted loader.
		*/
		function pinSpinner(element) {
			const spinner = element;
			for (const animation of spinner.getAnimations?.({ subtree: true }) ?? []) animation.startTime = 0;
		}
		/**
		* Render a state dot.
		* @param props.state - which of `done`, `warning`, `ongoing`, `error`, or `idle` to show.
		* @param props.size - outer diameter in px; defaults to 14 for ongoing and 10 for solid states.
		* @param props.className - extra class for layout placement.
		* @param props.appearance - compact dot by default; step uses a filled check or hollow pending circle.
		* @returns the dot element (aria-hidden; pair with text for accessibility).
		*/
		function StateDot({ state, size, className, appearance = "dot" }) {
			const edge = size ?? (state === "ongoing" ? 14 : 10);
			if (state === "ongoing") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				ref: syncSpinner,
				className: clsx(StateDot_module_css_default.spinner, className),
				"data-state": "ongoing",
				width: edge,
				height: edge,
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					className: StateDot_module_css_default.spinnerMotion,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						className: StateDot_module_css_default.spinnerTrack,
						cx: "12",
						cy: "12",
						r: "9.5"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						className: StateDot_module_css_default.spinnerArc,
						cx: "12",
						cy: "12",
						r: "9.5"
					})]
				})
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: clsx(appearance === "step" ? StateDot_module_css_default.step : StateDot_module_css_default.dot, className),
				"data-state": state,
				style: {
					width: edge,
					height: edge
				},
				"aria-hidden": "true",
				children: appearance === "step" && state === "done" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheckOutlineRegular, { size: edge - 2 })
			});
		}
		//#endregion
		//#region bundled module
		const css$2 = ".-s7_sa_control{border-radius:var(--dsw-radius-md);background:var(--dsw-alias-interactive-bg-hover);grid-auto-columns:1fr;grid-auto-flow:column;gap:2px;padding:4px;display:inline-grid;position:relative}.-s7_sa_indicator{width:calc((100% - 8px - 2px * (var(--dsh-segment-count) - 1)) / var(--dsh-segment-count));border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-1);height:calc(100% - 8px);box-shadow:var(--dsw-elevation-soft);transform:translateX(calc(var(--dsh-segment-index) * (100% + 2px)));pointer-events:none;border:0;transition:transform .16s;position:absolute;top:4px;left:4px}.-s7_sa_tab{box-sizing:border-box;z-index:1;border-radius:var(--dsw-radius-sm);height:28px;color:var(--dsw-alias-label-secondary);font:inherit;white-space:nowrap;cursor:pointer;background:0 0;border:0;padding:0 16px;font-size:13px;font-weight:500;line-height:20px;transition:color .12s;position:relative}.-s7_sa_tab[aria-selected=true]{color:var(--dsw-alias-label-primary)}@media (hover:hover){.-s7_sa_tab:hover:not(:disabled){color:var(--dsw-alias-label-primary)}}.-s7_sa_tab:disabled{cursor:default;opacity:.4}.-s7_sa_tab:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}@media (prefers-reduced-motion:reduce){.-s7_sa_indicator,.-s7_sa_tab{transition:none}}";
		const tagId$2 = "@deepseek-ai/dsh-long-task/SegmentedControl.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$2) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$2;
			tag.textContent = css$2;
			document.head.appendChild(tag);
		}
		var SegmentedControl_module_css_default = {
			"control": "-s7_sa_control",
			"indicator": "-s7_sa_indicator",
			"tab": "-s7_sa_tab"
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/packages/client/ui-primitives/src/SegmentedControl.tsx
		function isWalkKey(key) {
			return key === "ArrowLeft" || key === "ArrowRight" || key === "ArrowUp" || key === "ArrowDown" || key === "Home" || key === "End";
		}
		/**
		* The enabled option a walk key lands on from the selected one: arrows step
		* to the nearest enabled neighbour and wrap, Home and End jump to the first
		* and last enabled option.
		*/
		function walk(options, from, key) {
			const enabled = options.filter((option) => option.disabled !== true);
			if (key === "Home") return enabled[0];
			if (key === "End") return enabled[enabled.length - 1];
			const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : -1;
			const count = options.length;
			for (let offset = 1; offset < count; offset += 1) {
				const candidate = options[((from + step * offset) % count + count) % count];
				if (candidate !== void 0 && candidate.disabled !== true) return candidate;
			}
		}
		/**
		* Render a segmented control.
		* @param props.id - the owner's base id: each tab is `<id>-<value>` and names
		* `<id>-<value>-panel` as the panel it controls.
		* @param props.value - the selected option's value; the control is fully controlled.
		* @param props.options - the segments in display order; at least two.
		* @param props.onChange - called with the value a click or a walk key asks for,
		* never with the value already selected.
		* @param props.label - localized accessible name of the tablist.
		* @param props.disabled - lock every segment, typically while the shown panel
		* has a write or a fetch in flight that switching would orphan.
		* @param props.className - extra class for layout placement.
		* @returns the tablist element.
		*/
		function SegmentedControl({ id, value, options, onChange, label, disabled = false, className }) {
			const list = (0, react.useRef)(null);
			const selected = options.findIndex((option) => option.value === value);
			(0, react.useEffect)(() => {
				const root = list.current;
				/* v8 ignore next -- the ref is attached to the always-rendered root before any effect runs. */
				if (root === null) return;
				if (!root.contains(document.activeElement)) return;
				root.querySelector("[role=\"tab\"][aria-selected=\"true\"]")?.focus();
			}, [value]);
			const onKeyDown = (event) => {
				if (!isWalkKey(event.key)) return;
				event.preventDefault();
				const target = walk(options, selected, event.key);
				if (target !== void 0 && target.value !== value) onChange(target.value);
			};
			const indicator = {
				"--dsh-segment-count": String(options.length),
				"--dsh-segment-index": String(selected)
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: list,
				role: "tablist",
				"aria-label": label,
				className: clsx(SegmentedControl_module_css_default.control, className),
				style: indicator,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: SegmentedControl_module_css_default.indicator
				}), options.map((option) => {
					const active = option.value === value;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						id: `${id}-${option.value}`,
						type: "button",
						role: "tab",
						"aria-selected": active,
						"aria-controls": `${id}-${option.value}-panel`,
						tabIndex: active ? 0 : -1,
						disabled: disabled || option.disabled === true,
						title: option.title,
						className: SegmentedControl_module_css_default.tab,
						onClick: () => {
							if (!active) onChange(option.value);
						},
						onKeyDown,
						children: option.label
					}, option.value);
				})]
			});
		}
		//#endregion
		//#region src/client/format.ts
		/** Shared pure formatters, live clock hook and localized Markdown report builder. */
		/** Live calls in the current step are pending, not unresolved actions from a stopped run. */
		function hasUncertainActions(job, flow) {
			const live = job.phase === "active" && flow?.jobId === job.jobId && flow.endedAt === null ? new Set(flow.steps.filter((step) => step.endedAt === null).flatMap((step) => step.tools.filter((tool) => tool.status === "running").map((tool) => tool.id))) : /* @__PURE__ */ new Set();
			return job.pendingCalls.some((id) => !live.has(id));
		}
		/** Tick once per second only while a live timer is needed; zero overhead while idle. */
		function useLiveNow(enabled) {
			const [now, setNow] = (0, react.useState)(() => Date.now());
			(0, react.useEffect)(() => {
				if (!enabled) return;
				setNow(Date.now());
				const timer = setInterval(() => {
					setNow(Date.now());
				}, 1e3);
				return () => {
					clearInterval(timer);
				};
			}, [enabled]);
			return enabled ? now : Date.now();
		}
		/** Effective elapsed milliseconds including the currently active run segment. */
		function jobLiveElapsedMs(job, now) {
			const activeDelta = job.phase === "active" && job.activeSince > 0 ? Math.max(0, now - job.activeSince) : 0;
			return Math.max(0, job.elapsedMs + activeDelta);
		}
		/** Effective per-job ceilings combining creation snapshot and runtime extensions. */
		function effectiveJobLimits(job) {
			if (!job.budget) return null;
			const { limits, extra } = job.budget;
			return {
				toolCalls: limits.toolCalls + (extra.toolCalls ?? 0),
				minutes: limits.minutes + (extra.minutes ?? 0),
				modelTokens: limits.modelTokens + (extra.modelTokens ?? 0),
				cost: limits.cost + (extra.cost ?? 0),
				assessments: limits.assessments + (extra.assessments ?? 0),
				noProgress: limits.noProgress + (extra.noProgress ?? 0)
			};
		}
		/** Human-readable elapsed clock (`42s`, `12:05`, `1h 24m`). */
		function formatElapsedClock(ms) {
			const totalSeconds = Math.max(0, Math.floor(ms / 1e3));
			if (totalSeconds < 60) return `${totalSeconds}s`;
			const minutes = Math.floor(totalSeconds / 60);
			const seconds = totalSeconds % 60;
			if (minutes < 60) return `${minutes}:${String(seconds).padStart(2, "0")}`;
			const hours = Math.floor(minutes / 60);
			const remMinutes = minutes % 60;
			return `${hours}h ${String(remMinutes).padStart(2, "0")}m`;
		}
		/** Format one step's duration, supporting live running steps and multi-minute turns. */
		function formatStepDuration(start, end, now, secondsUnit) {
			const delta = Math.max(0, (end ?? now) - start);
			if (delta < 6e4) return `${(delta / 1e3).toFixed(1)} ${secondsUnit}`;
			return formatElapsedClock(delta);
		}
		/** Compact token counter (`840`, `12.4k`, `1.25M`). */
		function formatCompactCount(count) {
			if (count < 1e3) return String(count);
			if (count < 1e6) return `${(count / 1e3).toFixed(count < 1e4 ? 1 : 0)}k`;
			return `${(count / 1e6).toFixed(2)}M`;
		}
		/** Format the frozen route and reviewer identity, including the resolved or configured model name. */
		function formatReviewerSummary(job, copy) {
			if (job.route === "pending") return copy.routing;
			if (job.route === "non_coding") {
				if (job.nonCodingMode === "direct") return copy.nonCoding;
				if (job.nonCodingMode === "selfCheck") return copy.selfReview;
			} else if (!job.reviewEnabled) return copy.selfReview;
			const backend = job.reviewer?.backend ?? "laya";
			if (backend === "jev") {
				const model = job.resolvedReviewerModel || job.reviewer?.model || "";
				return model ? `JEV · ${model}` : "JEV";
			}
			if (backend === "subagent") {
				const subModel = job.reviewer?.subagentModel?.trim() || job.reviewer?.subagentProvider?.trim() || "";
				return subModel ? `${copy.subagentReviewer} · ${subModel}` : copy.subagentReviewer;
			}
			return job.resolvedReviewerModel ? `Laya · ${job.resolvedReviewerModel}` : "Laya";
		}
		/** Estimate actual cost spent from recorded tokens and configured/frozen per-million unit prices. */
		function estimatedCostUsed(job, fallbackPrices) {
			const inPrice = job.inputPerMillion > 0 ? job.inputPerMillion : fallbackPrices?.inputPerMillion ?? 0;
			const outPrice = job.outputPerMillion > 0 ? job.outputPerMillion : fallbackPrices?.outputPerMillion ?? 0;
			if (inPrice <= 0 || outPrice <= 0 || job.usageUnknown) return null;
			return (job.inputTokens * inPrice + job.outputTokens * outPrice) / 1e6;
		}
		/** Format cost figures with appropriate precision (`0.0042`, `1.25`). */
		function formatCostAmount(amount) {
			if (amount === 0) return "0.00";
			if (amount < .01) return amount.toFixed(4);
			if (amount < 10) return amount.toFixed(3);
			return amount.toFixed(2);
		}
		/** Build a localized Markdown acceptance report for the current job. */
		function buildAcceptanceReport(job, phaseText, reviewerText, now, labels, flow, fallbackPrices) {
			const limits = effectiveJobLimits(job);
			const elapsed = formatElapsedClock(jobLiveElapsedMs(job, now));
			const totalTokens = job.inputTokens + job.outputTokens;
			const tokenPct = limits && limits.modelTokens > 0 ? ` (${Math.round(totalTokens / limits.modelTokens * 100)}%)` : "";
			const costUsed = estimatedCostUsed(job, fallbackPrices);
			const costLine = costUsed !== null || limits && limits.cost > 0 ? `- ${labels.cost ?? "Cost"}: ${costUsed === null ? "—" : formatCostAmount(costUsed)}${limits && limits.cost > 0 ? ` / ${formatCostAmount(limits.cost)}${costUsed !== null ? ` (${Math.round(costUsed / limits.cost * 100)}%)` : ""}` : ""}` : null;
			const lines = [
				`# ${labels.heading}`,
				"",
				`- ${labels.jobId}: \`${job.jobId ?? "—"}\``,
				`- ${labels.status}: ${phaseText}`,
				`- ${labels.routeAndReviewer}: ${reviewerText}`,
				`- ${labels.threshold}: ${job.threshold}%`,
				`- ${labels.elapsed}: ${elapsed}${limits ? ` / ${limits.minutes}m` : ""}`,
				`- ${labels.toolCalls}: ${job.toolCalls}${limits ? ` / ${limits.toolCalls}` : ""}`,
				`- ${labels.tokens}: ${totalTokens.toLocaleString("en-US")}${limits ? ` / ${limits.modelTokens.toLocaleString("en-US")}${tokenPct}` : ""}`,
				...costLine ? [costLine] : [],
				`- ${labels.assessments}: ${job.assessments}${limits ? ` / ${limits.assessments}` : ""}`
			];
			if (job.testGuard && job.testGuard !== "off") lines.push(`- ${labels.testGuard ?? "Test guard"}: ${job.testGuard}`);
			function decisionLabel(basis) {
				return labels.decisionName?.(basis) ?? {
					deterministic: "Host checks",
					model: "Reviewer decision",
					self: "Primary-model self-check"
				}[basis];
			}
			function addSignals(signals) {
				for (const signal of signals ?? []) lines.push(`  - ${labels.signalName?.(signal.name) ?? signal.name}: ${Math.round(signal.rate * 100)}%`);
			}
			const reviews = !flow?.jobId || flow.jobId === job.jobId ? [...flow?.reviews ?? []].reverse() : [];
			if (job.reason) lines.push(`- ${labels.reasonHeading}: ${job.reason}`);
			lines.push("", `## ${labels.acceptedHeading} (${job.acceptances.length})`, "");
			if (job.acceptances.length === 0) lines.push(`- ${labels.none}`);
			else {
				const titles = new Map((flow?.tasks ?? []).map((task) => [task.id, task.title]));
				for (const item of job.acceptances) {
					const title = titles.get(item.taskId);
					const pathText = item.paths.length > 0 ? ` (${labels.pathsLabel}: ${item.paths.join(", ")})` : "";
					lines.push(`- **${item.taskId}**${title ? ` · ${title}` : ""}: ${item.basis ? decisionLabel(item.basis) : item.score === null ? "—" : (item.score * 100).toFixed(1) + "%"}${pathText}`);
					const matched = reviews.flatMap((review) => review.items ?? []).find((row) => row.id === item.taskId && row.passed && row.result === item.result && row.score?.rate === item.score && JSON.stringify(row.evidenceIds) === JSON.stringify(item.evidenceIds));
					const guard = item.testGuard ?? matched?.testGuard;
					if (guard && (guard.addedTests.length || guard.declaredEdits.length || guard.undeclaredEdits.length || guard.weakening.length || guard.skipDeltas.length)) {
						const parts = [];
						if (guard.addedTests.length) parts.push(`addedTests=${guard.addedTests.join(", ")}`);
						if (guard.declaredEdits.length) parts.push(`declaredEdits=${guard.declaredEdits.map((e) => `${e.path} (${e.reason})`).join("; ")}`);
						if (guard.undeclaredEdits.length) parts.push(`undeclaredEdits=${guard.undeclaredEdits.map((e) => e.path).join(", ")}`);
						if (guard.weakening.length) parts.push(`weakening=${guard.weakening.map((w) => `${w.file}:${w.line}`).join(", ")}`);
						if (guard.skipDeltas.length) parts.push(`skipDeltas=${guard.skipDeltas.map((s) => `${s.command} ${s.baseline}->${s.current}`).join("; ")}`);
						lines.push(`  - ${labels.testGuard ?? "Test guard"} (${guard.decision}): ${parts.join(" | ")}`);
					}
					addSignals(item.signals ?? matched?.score?.signals);
				}
			}
			const overallDecision = reviews.find((review) => review.stage === "overall" && review.basis);
			if (overallDecision?.basis) lines.push("", `- ${labels.heading}: ${decisionLabel(overallDecision.basis)}`);
			const advisoryRows = [...job.acceptances.map((item) => ({
				label: item.taskId,
				concerns: item.concerns
			})), {
				label: labels.heading,
				concerns: overallDecision?.concerns
			}].filter((row) => row.concerns?.length);
			if (advisoryRows.length) {
				lines.push("", `## ${labels.advisoryHeading ?? "Laya advisory"}`, "");
				for (const row of advisoryRows) for (const note of row.concerns ?? []) lines.push(`- **${row.label}** · ${note}`);
			}
			const findings = [...job.acceptances.flatMap((item) => (item.hostFindings ?? []).map((finding) => ({
				...finding,
				label: item.taskId
			}))), ...(overallDecision?.hostFindings ?? []).map((finding) => ({
				...finding,
				label: labels.heading
			}))];
			for (const finding of findings) lines.push(`- **${finding.label}** · [${finding.code}] ${finding.text}`);
			const pending = (flow?.tasks ?? []).filter((task) => !job.acceptances.some((item) => item.taskId === task.id)).map((task) => reviews.flatMap((review) => review.items ?? []).find((row) => row.id === task.id && row.result === task.result && JSON.stringify(row.evidenceIds) === JSON.stringify(task.evidenceIds))).filter((row) => row?.score?.signals?.length);
			const overall = reviews.find((review) => review.stage === "overall")?.score?.signals;
			if (pending.length || overall?.length) {
				lines.push("", `## ${labels.signalHeading ?? "Acceptance signals"}`, "");
				for (const row of pending) if (row) {
					lines.push(`- **${row.id}** · ${row.title}`);
					addSignals(row.score?.signals);
				}
				if (overall?.length) {
					lines.push(`- ${labels.heading}`);
					addSignals(overall);
				}
			}
			if (labels.criterionLabel) {
				const label = labels.criterionLabel;
				const invalid = new Set([...job.revalidating, ...job.changes.map((change) => change.taskId)]);
				const latest = reviews[0];
				const current = latest && latest.seq >= (flow?.taskSeq ?? 0) ? latest : void 0;
				const sections = [];
				function addCriteria(title, rows) {
					if (!rows?.length) return;
					sections.push(`- **${title}**`);
					for (const row of rows) {
						const status = label(`criterion_${row.status}`);
						const source = label(row.source === "host" ? "criterionHost" : "criterionModel");
						const text = row.requirement.replace(/\r?\n/g, "\n    ");
						const explanation = "detail" in row ? row.detail : row.reason ? label(`criterion_${row.reason}`) : "";
						const detail = explanation ? "\n    " + explanation.replace(/\r?\n/g, "\n    ") : "";
						sections.push(`  - ${status} · ${source} — ${text}${detail}`);
						if ("checks" in row) for (const check of row.checks ?? []) sections.push(`    - ${check.file}`, ...check.tests.map((name) => "      - " + name.replace(/\r?\n/g, "\n        ")));
					}
				}
				const tasks = !flow?.jobId || flow.jobId === job.jobId ? flow?.tasks ?? [] : [];
				const acceptedById = new Map(job.acceptances.map((acceptance) => [acceptance.taskId, acceptance]));
				for (const task of tasks) {
					const row = current?.items?.find((item) => item.id === task.id && item.requirement === task.requirement && item.title === task.title && item.status === task.status && item.result === task.result && JSON.stringify(item.evidenceIds) === JSON.stringify(task.evidenceIds));
					const freshDiagnosis = row && (!invalid.has(task.id) || !row.passed && job.revalidating.includes(task.id));
					addCriteria(task.id, (freshDiagnosis ? row.hostCriterionResults ?? row.score?.criterionResults : void 0) ?? (!invalid.has(task.id) ? acceptedById.get(task.id)?.criterionResults : void 0));
				}
				for (const row of job.acceptances) if (!invalid.has(row.taskId) && !tasks.some((task) => task.id === row.taskId)) addCriteria(row.taskId, row.criterionResults);
				const reopened = latest && flow?.reopenedByReviewSeq === latest.seq;
				if (latest?.stage === "overall" && (reopened || current && !invalid.size)) addCriteria(labels.heading, latest.hostCriterionResults ?? latest.score?.criterionResults);
				if (sections.length) lines.push("", `## ${label("criterionHeading")}`, "", ...sections);
			}
			if (job.changes.length > 0) {
				lines.push("", `## ${labels.changesHeading}`, "");
				for (const change of job.changes) lines.push(`- **${change.taskId}**: ${change.paths.join(", ")} — ${change.reason}`);
			}
			return lines.join("\n") + "\n";
		}
		/** Trigger a browser download for a generated UTF-8 Markdown file. */
		function downloadMarkdown(filename, content) {
			const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = filename;
			link.click();
			URL.revokeObjectURL(url);
		}
		//#endregion
		//#region bundled module
		const css$1 = "@keyframes nmaoLa_loopSpin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}@keyframes nmaoLa_loopSweep{0%{transform:translate(-100%)}to{transform:translate(220%)}}@keyframes nmaoLa_chipPulse{0%,to{box-shadow:0 0 0 0 color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 26%, transparent)}50%{box-shadow:0 0 0 3.5px color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 0%, transparent)}}.nmaoLa_panel{box-sizing:border-box;border-left:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);width:100%;min-width:0;height:100%;min-height:0;color:var(--dsw-alias-label-primary);font:13px/20px var(--dsw-font-family,system-ui, sans-serif);flex:auto;padding:0 16px 24px;overflow-y:auto}.nmaoLa_stickyHeader{z-index:3;background:color-mix(in srgb, var(--dsw-alias-bg-base) 86%, transparent);backdrop-filter:blur(10px);border-bottom:.5px solid var(--dsw-alias-border-l1);justify-content:space-between;align-items:center;gap:8px;padding:12px 0 10px;display:flex;position:sticky;top:0}.nmaoLa_headerMain{align-items:center;gap:7px;min-width:0;display:flex}.nmaoLa_brandGlyph{width:22px;height:22px;color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));background:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 12%, transparent);border-radius:7px;flex:none;justify-content:center;align-items:center;transition:transform .22s cubic-bezier(.22,1,.36,1),background-color .18s;display:inline-flex}.nmaoLa_brandGlyph[data-spinning] svg{animation:3.4s linear infinite nmaoLa_loopSpin}.nmaoLa_headerMain h2{letter-spacing:-.01em;margin:0;font-size:14px;font-weight:600;line-height:20px}.nmaoLa_turnBadge{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;font-size:11px;line-height:16px}.nmaoLa_close,.nmaoLa_toggle{color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;border-radius:var(--dsw-radius-sm,6px);background:0 0;border:0}.nmaoLa_close{padding:0 6px;font-size:18px;line-height:24px}.nmaoLa_toggle{align-items:center;gap:5px;padding:4px 8px;display:inline-flex}@media (hover:hover){.nmaoLa_toggle:hover,.nmaoLa_close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}.nmaoLa_toggle:focus-visible,.nmaoLa_close:focus-visible,.nmaoLa_step summary:focus-visible,.nmaoLa_usageDetails summary:focus-visible,.nmaoLa_history>summary:focus-visible,.nmaoLa_taskItems summary:focus-visible,.nmaoLa_planDetails summary:focus-visible,.nmaoLa_collapsedGroup>summary:focus-visible,.nmaoLa_reviewHistory>summary:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color);outline-offset:2px}.nmaoLa_statusCard{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base));flex-direction:column;gap:8px;margin-top:12px;padding:12px 14px;transition:border-color .2s,background-color .2s,box-shadow .22s;display:flex;position:relative;overflow:hidden;box-shadow:0 1px 2px #00000008,inset 0 .5px #ffffff1f}.nmaoLa_statusCard[data-tone=active]{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 36%, var(--dsw-alias-border-l1));background:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 5%, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)))}.nmaoLa_statusCard[data-tone=active]:before{content:\"\";background:linear-gradient(90deg, transparent, var(--dsw-alias-brand-primary,#a2674d), transparent);width:45%;height:2px;animation:2.4s cubic-bezier(.4,0,.2,1) infinite nmaoLa_loopSweep;position:absolute;top:0;left:0}.nmaoLa_statusCard[data-tone=warn]{border-width:1px;border-color:color-mix(in srgb, var(--dsw-alias-state-warn-label) 40%, var(--dsw-alias-border-l1));background:color-mix(in srgb, var(--dsw-alias-state-warn-label) 5%, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)))}.nmaoLa_statusCard[data-tone=error]{border-width:1px;border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1));background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 5%, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)))}.nmaoLa_statusCard[data-tone=done]{border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, var(--dsw-alias-border-l1));background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 4%, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)))}.nmaoLa_statusRow{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.nmaoLa_statusLabel{font-size:13px;font-weight:500;line-height:20px}.nmaoLa_statusCard[data-tone=done] .nmaoLa_statusLabel{color:var(--dsw-alias-state-success-primary)}.nmaoLa_statusCard[data-tone=warn] .nmaoLa_statusLabel{color:var(--dsw-alias-state-warn-label)}.nmaoLa_statusCard[data-tone=error] .nmaoLa_statusLabel{color:var(--dsw-alias-state-error-primary)}.nmaoLa_statusPills{flex-wrap:wrap;align-items:center;gap:5px;margin-left:auto;display:inline-flex}.nmaoLa_guardTag{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent);border:.5px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 24%, transparent);border-radius:999px;padding:2px 7px;font-size:10px;font-weight:500;line-height:15px}.nmaoLa_guardTag[data-mode=observe]{color:var(--dsw-alias-label-secondary);background:color-mix(in srgb, var(--dsw-alias-label-tertiary) 12%, transparent);border-color:var(--dsw-alias-border-l1)}.nmaoLa_reviewerTag{background:var(--dsw-alias-bg-layer-3,color-mix(in srgb, var(--dsw-alias-label-tertiary) 12%, transparent));color:var(--dsw-alias-label-secondary);border-radius:999px;padding:2px 8px;font-size:11px;line-height:16px}.nmaoLa_statusReason{color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;margin:0;font-size:12px;line-height:18px}.nmaoLa_warnCallout{color:var(--dsw-alias-state-warn-label);overflow-wrap:anywhere;margin:0;font-size:12px;line-height:18px}.nmaoLa_inlineError{color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere;margin:0;font-size:12px;line-height:18px}.nmaoLa_actionBar{flex-wrap:wrap;gap:8px;margin-top:2px;display:flex}.nmaoLa_emptyState{color:var(--dsw-alias-label-secondary);margin:24px 0;font-size:12px;line-height:18px}.nmaoLa_completionBanner{border:1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-md,8px);background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, transparent);flex-direction:column;gap:6px;margin-top:12px;padding:12px;display:flex}.nmaoLa_completionBannerHead{align-items:center;gap:8px;display:flex}.nmaoLa_completionBannerHead strong{font-size:13px;font-weight:500;line-height:20px}.nmaoLa_bannerScore{font-variant-numeric:tabular-nums;color:var(--dsw-alias-state-success-primary);margin-left:auto;font-size:13px;font-weight:500;line-height:20px}.nmaoLa_completionBanner p{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:18px}.nmaoLa_stepper{border-bottom:.5px solid var(--dsw-alias-border-l1);flex-wrap:wrap;align-items:center;gap:6px 4px;margin:0;padding:12px 0;list-style:none;display:flex}.nmaoLa_stepChip{background:color-mix(in srgb, var(--dsw-alias-label-tertiary) 8%, transparent);color:var(--dsw-alias-label-tertiary);border:.5px solid #0000;border-radius:999px;align-items:center;gap:4px;padding:3px 8px;font-size:11px;line-height:16px;transition:background-color .16s,border-color .16s,color .16s;display:inline-flex}.nmaoLa_stepChip:not(:last-child){margin-inline-end:10px;position:relative}.nmaoLa_stepChip:not(:last-child):after{content:\"›\";color:color-mix(in srgb, var(--dsw-alias-label-tertiary) 55%, transparent);pointer-events:none;font-size:12px;position:absolute;inset-inline-end:-9px}.nmaoLa_stepIndex{font-family:var(--ds-font-family-code,ui-monospace, monospace);font-variant-numeric:tabular-nums}.nmaoLa_stepName{font-weight:400}.nmaoLa_stepChip[data-passed]{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 22%, transparent)}.nmaoLa_stepChip[data-current]{color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary)) 48%, transparent);background:color-mix(in srgb, var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary)) 12%, transparent);font-weight:500;animation:2.4s ease-in-out infinite nmaoLa_chipPulse}.nmaoLa_stepChip[data-abnormal]{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent)}.nmaoLa_stepWait{font-size:11px}.nmaoLa_sectionHeader{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;display:flex}.nmaoLa_sectionHeader h3{margin:0;font-size:13px;font-weight:500;line-height:20px}.nmaoLa_budgetSection{border-bottom:.5px solid var(--dsw-alias-border-l1);padding:14px 0}.nmaoLa_warnTag{color:var(--dsw-alias-state-warn-label);font-size:11px;font-weight:500;line-height:16px}.nmaoLa_budgetGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;display:grid}.nmaoLa_budgetCell{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,9px);background:var(--dsw-alias-bg-layer-2,transparent);flex-direction:column;gap:5px;min-width:0;padding:8px 10px;transition:transform .16s cubic-bezier(.22,1,.36,1),border-color .16s,box-shadow .18s;display:flex}.nmaoLa_budgetCell[data-full]{grid-column:1/-1}@media (hover:hover){.nmaoLa_budgetCell:hover{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 28%, var(--dsw-alias-border-l1));transform:translateY(-1px);box-shadow:0 2px 6px #0000000a}}.nmaoLa_budgetCellTop{color:var(--dsw-alias-label-secondary);justify-content:space-between;align-items:baseline;gap:6px;font-size:11px;line-height:16px;display:flex}.nmaoLa_budgetCellTop strong{color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;font-weight:500}.nmaoLa_budgetCell[data-warn] .nmaoLa_budgetCellTop strong{color:var(--dsw-alias-state-warn-label)}.nmaoLa_meterTrack{background:color-mix(in srgb, var(--dsw-alias-label-tertiary) 16%, transparent);border-radius:999px;width:100%;height:5px;overflow:hidden}.nmaoLa_meterFill,.nmaoLa_meterFillDone{background:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));border-radius:999px;height:100%;transition:width .36s cubic-bezier(.22,1,.36,1)}.nmaoLa_meterFillDone{background:var(--dsw-alias-state-success-primary)}.nmaoLa_budgetCell[data-warn] .nmaoLa_meterFill,.nmaoLa_dimensionRow[data-low] .nmaoLa_meterFill{background:var(--dsw-alias-state-warn-label)}.nmaoLa_planInfo{border-bottom:.5px solid var(--dsw-alias-border-l1);overflow-wrap:anywhere;padding:12px 0}.nmaoLa_planPending{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:18px}.nmaoLa_planDetails summary{cursor:pointer;justify-content:space-between;align-items:baseline;gap:8px;font-size:12px;font-weight:500;line-height:18px;display:flex}.nmaoLa_planBody{color:var(--dsw-alias-label-secondary);margin:6px 0 0;font-size:12px;line-height:18px}.nmaoLa_planPath{color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;margin-top:4px;font-size:11px;line-height:16px;display:block}.nmaoLa_summaryMeta{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;text-overflow:ellipsis;white-space:nowrap;max-width:180px;font-size:11px;font-weight:400;line-height:16px;overflow:hidden}.nmaoLa_taskSummary{border-bottom:.5px solid var(--dsw-alias-border-l1);padding:14px 0}.nmaoLa_checklistRatio{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;font-size:12px;line-height:18px}.nmaoLa_checklistRatio strong{color:var(--dsw-alias-label-primary);font-weight:500}.nmaoLa_collapsedGroup{border-bottom:.5px solid var(--dsw-alias-border-l1);margin-top:10px;padding:6px 0}.nmaoLa_collapsedGroup>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}.nmaoLa_taskItems{flex-direction:column;gap:6px;margin:10px 0 0;padding:0;list-style:none;display:flex}.nmaoLa_taskItems>li{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,9px);background:var(--dsw-alias-bg-base);border-left:2.5px solid #0000;padding:9px 11px;transition:transform .16s cubic-bezier(.22,1,.36,1),border-color .16s,background-color .16s,box-shadow .18s}@media (hover:hover){.nmaoLa_taskItems>li:hover{transform:translateY(-.5px);box-shadow:0 2px 8px #0000000a}}.nmaoLa_failedDimList,.nmaoLa_guardChipRow{flex-wrap:wrap;gap:5px;margin-top:6px;display:flex}.nmaoLa_failedDimPill,.nmaoLa_guardChip{font-variant-numeric:tabular-nums;border-radius:999px;align-items:center;padding:1px 7px;font-size:11px;font-weight:500;line-height:16px;display:inline-flex}.nmaoLa_failedDimPill{color:var(--dsw-alias-state-warn-label);background:color-mix(in srgb, var(--dsw-alias-state-warn-label) 12%, transparent);border:.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-label) 30%, transparent)}.nmaoLa_guardChip[data-tone=error]{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent);border:.5px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent)}.nmaoLa_guardChip[data-tone=warn]{color:var(--dsw-alias-state-warn-label);background:color-mix(in srgb, var(--dsw-alias-state-warn-label) 12%, transparent);border:.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-label) 30%, transparent)}.nmaoLa_guardChip[data-tone=info]{color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));background:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 11%, transparent);border:.5px solid color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 28%, transparent)}.nmaoLa_guardChip[data-tone=ok]{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);border:.5px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 26%, transparent)}.nmaoLa_taskItems>li[data-current-task]{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary)) 30%, var(--dsw-alias-border-l1));border-left-color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));background:var(--dsw-alias-bg-layer-2,color-mix(in srgb, var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary)) 5%, transparent))}.nmaoLa_taskItems summary{cursor:pointer;flex-wrap:wrap;align-items:center;gap:8px;display:flex}.nmaoLa_taskTitle{overflow-wrap:anywhere;flex:1;min-width:110px;font-size:12px;font-weight:500;line-height:18px}.nmaoLa_taskScore{font-variant-numeric:tabular-nums;font-size:12px;font-weight:500;line-height:18px}.nmaoLa_taskBadge{background:color-mix(in srgb, var(--dsw-alias-label-tertiary) 10%, transparent);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:1px 7px;font-size:11px;line-height:16px}.nmaoLa_taskItems li[data-visual=passed] .nmaoLa_taskBadge{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent)}.nmaoLa_taskItems li[data-visual=repair] .nmaoLa_taskBadge{color:var(--dsw-alias-state-warn-label);background:color-mix(in srgb, var(--dsw-alias-state-warn-label) 12%, transparent)}.nmaoLa_taskItems li[data-visual=working] .nmaoLa_taskBadge,.nmaoLa_taskItems li[data-visual=awaiting] .nmaoLa_taskBadge{color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));background:color-mix(in srgb, var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary)) 12%, transparent)}.nmaoLa_taskRequirement{color:var(--dsw-alias-label-secondary);white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 0;font-size:12px;line-height:18px}.nmaoLa_taskMeta,.nmaoLa_taskHint{color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;margin:4px 0 0;font-size:11px;line-height:16px}.nmaoLa_taskMeta strong{color:var(--dsw-alias-label-secondary);font-weight:500}.nmaoLa_criteria{color:var(--dsw-alias-label-primary);margin-block:10px;font-size:12px;line-height:1.5}.nmaoLa_criteria h4{font-size:inherit;margin:0;font-weight:600}.nmaoLa_criteria ol{margin:0;padding-inline-start:1.65em;list-style:decimal}.nmaoLa_criteria li{border-bottom:1px solid var(--dsw-alias-border-l1);padding-block:6px}.nmaoLa_criteria li:last-child{border-bottom:0}.nmaoLa_criterionText,.nmaoLa_criteria li p{white-space:pre-wrap;overflow-wrap:anywhere}.nmaoLa_criterionMeta{flex-wrap:wrap;gap:8px;margin-top:2px;display:flex}.nmaoLa_criterionMeta,.nmaoLa_criteria li p{color:var(--dsw-alias-label-secondary);font-size:11px}.nmaoLa_criteria li p{margin:2px 0 0}.nmaoLa_criteria li details>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:11px;display:list-item}.nmaoLa_criterionMeta strong[data-status=satisfied]{color:var(--dsw-alias-state-success-primary)}.nmaoLa_criterionMeta strong[data-status=unmet]{color:var(--dsw-alias-state-error-primary)}.nmaoLa_taskGap{color:var(--dsw-alias-state-warn-label);overflow-wrap:anywhere;margin:6px 0 0;font-size:12px;line-height:18px}.nmaoLa_assessmentBox{border-bottom:.5px solid var(--dsw-alias-border-l1);flex-direction:column;gap:8px;padding:14px 0;display:flex}.nmaoLa_completion{flex-wrap:wrap;align-items:baseline;gap:8px;display:flex}.nmaoLa_completion>span:first-child{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}.nmaoLa_completion strong{font-variant-numeric:tabular-nums;font-size:16px;font-weight:500;line-height:22px}.nmaoLa_reviewOutcome{color:var(--dsw-alias-label-secondary);margin-left:auto;font-size:12px;line-height:18px}.nmaoLa_completion[data-outcome=passed] .nmaoLa_reviewOutcome{color:var(--dsw-alias-state-success-primary)}.nmaoLa_completion[data-outcome=repair] .nmaoLa_reviewOutcome,.nmaoLa_completion[data-outcome=borderline] .nmaoLa_reviewOutcome{color:var(--dsw-alias-state-warn-label)}.nmaoLa_completion[data-outcome=blocked] .nmaoLa_reviewOutcome,.nmaoLa_completion[data-outcome=error] .nmaoLa_reviewOutcome{color:var(--dsw-alias-state-error-primary)}.nmaoLa_dimensionList{flex-direction:column;gap:7px;margin-top:6px;display:flex}.nmaoLa_dimensionRow{color:var(--dsw-alias-label-secondary);grid-template-columns:minmax(84px,118px) 1fr auto;align-items:center;gap:8px;font-size:11px;line-height:16px;display:grid}.nmaoLa_dimensionRow strong{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);font-weight:500}.nmaoLa_dimensionRow[data-low] strong{color:var(--dsw-alias-state-warn-label)}.nmaoLa_reviewHistory{margin-top:4px}.nmaoLa_reviewHistory>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);justify-content:space-between;align-items:center;font-size:12px;line-height:18px;display:flex}.nmaoLa_reviewHistoryList{margin:8px 0 0;padding:0;list-style:none}.nmaoLa_reviewHistoryList li{border-top:.5px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);justify-content:space-between;align-items:baseline;gap:8px;padding:6px 0;font-size:11px;line-height:16px;display:flex}.nmaoLa_reviewHistoryList strong{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);font-weight:500}.nmaoLa_usage{border-bottom:.5px solid var(--dsw-alias-border-l1);padding:14px 0}.nmaoLa_scopeSwitch{max-width:160px}.nmaoLa_compactMetrics{color:var(--dsw-alias-label-secondary);flex-wrap:wrap;align-items:baseline;gap:6px;margin-bottom:8px;font-size:12px;line-height:18px;display:flex}.nmaoLa_compactMetrics strong{color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;font-weight:500}.nmaoLa_metricWarn,.nmaoLa_metricWarn strong{color:var(--dsw-alias-state-error-primary)}.nmaoLa_usageDetails summary{cursor:pointer;justify-content:space-between;align-items:baseline;gap:8px;font-size:12px;line-height:18px;display:flex}.nmaoLa_usageList{margin:8px 0 0;padding:0;list-style:none}.nmaoLa_usageList li{border-top:.5px solid var(--dsw-alias-border-l1);padding:8px 0}.nmaoLa_usageList li>div{justify-content:space-between;align-items:baseline;gap:12px;display:flex}.nmaoLa_usageList code{overflow-wrap:anywhere;min-width:0;font-size:11px;line-height:16px}.nmaoLa_usageList strong{font-variant-numeric:tabular-nums;flex:none;font-size:12px;font-weight:500;line-height:18px}.nmaoLa_usageList p{color:var(--dsw-alias-label-secondary);margin:3px 0 0;font-size:11px;line-height:16px}.nmaoLa_usageHint{color:var(--dsw-alias-label-tertiary);margin:8px 0 0;font-size:11px;line-height:16px}.nmaoLa_history{border-bottom:.5px solid var(--dsw-alias-border-l1);padding:12px 0}.nmaoLa_history>summary{cursor:pointer;align-items:center;gap:8px;list-style:none;display:flex}.nmaoLa_history>summary::-webkit-details-marker{display:none}.nmaoLa_history>summary h3{flex:1;margin:0;font-size:13px;font-weight:500;line-height:20px}.nmaoLa_history>summary>span{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;font-size:11px;line-height:16px}.nmaoLa_historyBody{margin-top:6px}.nmaoLa_step{border-top:.5px solid var(--dsw-alias-border-l1);padding:8px 0}.nmaoLa_step summary{cursor:pointer;justify-content:space-between;align-items:center;font-size:12px;line-height:18px;display:flex}.nmaoLa_step summary>span:last-child{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;font:11px/16px ui-monospace,monospace}.nmaoLa_tools{margin:6px 0 0;padding:0;list-style:none}.nmaoLa_tools li{color:var(--dsw-alias-state-success-primary);align-items:center;gap:7px;margin:5px 0;display:flex}.nmaoLa_toolDot{background:currentColor;border-radius:50%;flex:none;width:6px;height:6px}.nmaoLa_tools code{color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;font-size:11px;line-height:16px;overflow:hidden}.nmaoLa_tools li>span:last-child{flex:none;font-size:11px;line-height:16px}.nmaoLa_tools li[data-tool-status=running]{color:var(--dsw-alias-state-business-primary)}.nmaoLa_tools li[data-tool-status=error]{color:var(--dsw-alias-state-error-primary)}.nmaoLa_tools li[data-tool-status=interrupted]{color:var(--dsw-alias-label-tertiary)}.nmaoLa_notice,.nmaoLa_noTools,.nmaoLa_finishReason,.nmaoLa_footer{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px}.nmaoLa_finishReason{margin-top:4px;font-family:ui-monospace,monospace;display:inline-block}.nmaoLa_noTools{margin:6px 0 0}.nmaoLa_footer{margin-top:12px;padding-top:14px}.nmaoLa_footer p{margin:4px 0 0}.nmaoLa_modalFooter{justify-content:flex-end;gap:8px;display:flex}.nmaoLa_modalDetails,.nmaoLa_modalForm{flex-direction:column;gap:10px;display:flex}.nmaoLa_modalOverallRow{border-radius:var(--dsw-radius-sm,6px);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent);flex-wrap:wrap;align-items:baseline;gap:8px;padding:10px 12px;display:flex}.nmaoLa_modalOverallRow strong{font-variant-numeric:tabular-nums;font-size:16px;font-weight:500;line-height:22px}.nmaoLa_modalOverallRow>span:last-child{color:var(--dsw-alias-label-secondary);margin-left:auto;font-size:12px}.nmaoLa_modalItemList{margin:0;padding:0;list-style:none}.nmaoLa_modalItemList>li{border-top:.5px solid var(--dsw-alias-border-l1);flex-wrap:wrap;justify-content:space-between;gap:12px;padding:8px 0;font-size:12px;line-height:18px;display:flex}.nmaoLa_modalItemList li>span{overflow-wrap:anywhere;min-width:0}.nmaoLa_modalItemList li>strong{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);flex:none;font-weight:500}.nmaoLa_modalItemList li[data-passed=true]>strong{color:var(--dsw-alias-state-success-primary)}.nmaoLa_modalField{justify-content:space-between;align-items:center;gap:12px;font-size:13px;line-height:20px;display:flex}.nmaoLa_modalInput{width:140px;font:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,4px);padding:5px 8px}@keyframes nmaoLa_stickyIn{0%{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}.nmaoLa_stickyCard{border-radius:var(--dsw-radius-md,10px);margin-top:10px;animation:.18s ease-out both nmaoLa_stickyIn}.nmaoLa_stickyCard[data-sticky-card=active],.nmaoLa_stickyCard[data-sticky-card=editing]{border:.5px solid color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 32%, var(--dsw-alias-border-l1));border-left:3px solid var(--dsw-alias-brand-primary,#a2674d);background:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 6%, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)));flex-direction:column;gap:8px;padding:10px 12px;display:flex}.nmaoLa_stickyHead{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;display:flex}.nmaoLa_stickyTitleRow{align-items:center;gap:6px;font-size:12px;line-height:18px;display:inline-flex}.nmaoLa_stickyTitleRow strong{color:var(--dsw-alias-label-primary);font-weight:600}.nmaoLa_stickyPin{font-size:12px;line-height:1}.nmaoLa_stickySource{background:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 14%, transparent);color:var(--dsw-alias-brand-primary,var(--dsw-alias-label-secondary));border-radius:999px;padding:1px 6px;font-size:10px;font-weight:500;line-height:15px}.nmaoLa_stickyMeta{align-items:center;gap:6px;display:inline-flex}.nmaoLa_stickyTtl{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;font-size:11px;line-height:16px}.nmaoLa_stickyBtn{border-radius:var(--dsw-radius-sm,6px);color:var(--dsw-alias-label-secondary);font:inherit;cursor:pointer;background:0 0;border:0;padding:2px 6px;font-size:11px;line-height:16px;transition:background-color .14s,color .14s}@media (hover:hover){.nmaoLa_stickyBtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}.nmaoLa_stickyList{flex-direction:column;gap:5px;margin:0;display:flex}.nmaoLa_stickyRow{grid-template-columns:44px minmax(0,1fr);align-items:baseline;gap:8px;font-size:12px;line-height:18px;display:grid}.nmaoLa_stickyRow dt{color:var(--dsw-alias-label-tertiary);font-size:11px;font-weight:500}.nmaoLa_stickyRow dd{color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;margin:0}.nmaoLa_stickyRow[data-blocked=true]{border-radius:var(--dsw-radius-sm,6px);background:color-mix(in srgb, var(--dsw-alias-state-warn-label,#b86f27) 10%, transparent);padding:5px 8px}.nmaoLa_stickyRow[data-blocked=true] dt,.nmaoLa_stickyRow[data-blocked=true] dd{color:var(--dsw-alias-state-warn-label,var(--dsw-alias-label-primary))}.nmaoLa_stickyEmptyTrigger{border:.5px dashed var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-md,9px);width:100%;color:var(--dsw-alias-label-secondary);font:inherit;text-align:left;cursor:pointer;background:0 0;align-items:center;gap:6px;padding:7px 10px;font-size:12px;line-height:17px;transition:border-color .14s,background-color .14s,color .14s;display:flex}@media (hover:hover){.nmaoLa_stickyEmptyTrigger:hover:not(:disabled){border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 55%, var(--dsw-alias-border-l1));background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}.nmaoLa_stickyEmptyHint{color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;margin-left:auto;font-size:11px;overflow:hidden}.nmaoLa_stickyForm{flex-direction:column;gap:7px;display:flex}.nmaoLa_stickyField{color:var(--dsw-alias-label-secondary);flex-direction:column;gap:3px;font-size:11px;line-height:16px;display:flex}.nmaoLa_stickyInput{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-base);width:100%;min-height:28px;color:var(--dsw-alias-label-primary);font:inherit;padding:4px 8px;font-size:12px;line-height:18px}.nmaoLa_stickyFormActions{justify-content:flex-end;gap:6px;margin-top:2px;display:flex}@media (prefers-reduced-motion:reduce){.nmaoLa_brandGlyph svg,.nmaoLa_statusCard:before,.nmaoLa_stepChip,.nmaoLa_stickyCard,.nmaoLa_budgetCell,.nmaoLa_taskItems>li,.nmaoLa_meterFill,.nmaoLa_meterFillDone{transition:none!important;animation:none!important}}";
		const tagId$1 = "@deepseek-ai/dsh-long-task/LoopPanel.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var LoopPanel_module_css_default = {
			"actionBar": "nmaoLa_actionBar",
			"assessmentBox": "nmaoLa_assessmentBox",
			"bannerScore": "nmaoLa_bannerScore",
			"brandGlyph": "nmaoLa_brandGlyph",
			"budgetCell": "nmaoLa_budgetCell",
			"budgetCellTop": "nmaoLa_budgetCellTop",
			"budgetGrid": "nmaoLa_budgetGrid",
			"budgetSection": "nmaoLa_budgetSection",
			"checklistRatio": "nmaoLa_checklistRatio",
			"chipPulse": "nmaoLa_chipPulse",
			"close": "nmaoLa_close",
			"collapsedGroup": "nmaoLa_collapsedGroup",
			"compactMetrics": "nmaoLa_compactMetrics",
			"completion": "nmaoLa_completion",
			"completionBanner": "nmaoLa_completionBanner",
			"completionBannerHead": "nmaoLa_completionBannerHead",
			"criteria": "nmaoLa_criteria",
			"criterionMeta": "nmaoLa_criterionMeta",
			"criterionText": "nmaoLa_criterionText",
			"dimensionList": "nmaoLa_dimensionList",
			"dimensionRow": "nmaoLa_dimensionRow",
			"emptyState": "nmaoLa_emptyState",
			"failedDimList": "nmaoLa_failedDimList",
			"failedDimPill": "nmaoLa_failedDimPill",
			"finishReason": "nmaoLa_finishReason",
			"footer": "nmaoLa_footer",
			"guardChip": "nmaoLa_guardChip",
			"guardChipRow": "nmaoLa_guardChipRow",
			"guardTag": "nmaoLa_guardTag",
			"headerMain": "nmaoLa_headerMain",
			"history": "nmaoLa_history",
			"historyBody": "nmaoLa_historyBody",
			"inlineError": "nmaoLa_inlineError",
			"loopSpin": "nmaoLa_loopSpin",
			"loopSweep": "nmaoLa_loopSweep",
			"meterFill": "nmaoLa_meterFill",
			"meterFillDone": "nmaoLa_meterFillDone",
			"meterTrack": "nmaoLa_meterTrack",
			"metricWarn": "nmaoLa_metricWarn",
			"modalDetails": "nmaoLa_modalDetails",
			"modalField": "nmaoLa_modalField",
			"modalFooter": "nmaoLa_modalFooter",
			"modalForm": "nmaoLa_modalForm",
			"modalInput": "nmaoLa_modalInput",
			"modalItemList": "nmaoLa_modalItemList",
			"modalOverallRow": "nmaoLa_modalOverallRow",
			"noTools": "nmaoLa_noTools",
			"notice": "nmaoLa_notice",
			"panel": "nmaoLa_panel",
			"planBody": "nmaoLa_planBody",
			"planDetails": "nmaoLa_planDetails",
			"planInfo": "nmaoLa_planInfo",
			"planPath": "nmaoLa_planPath",
			"planPending": "nmaoLa_planPending",
			"reviewHistory": "nmaoLa_reviewHistory",
			"reviewHistoryList": "nmaoLa_reviewHistoryList",
			"reviewOutcome": "nmaoLa_reviewOutcome",
			"reviewerTag": "nmaoLa_reviewerTag",
			"scopeSwitch": "nmaoLa_scopeSwitch",
			"sectionHeader": "nmaoLa_sectionHeader",
			"statusCard": "nmaoLa_statusCard",
			"statusLabel": "nmaoLa_statusLabel",
			"statusPills": "nmaoLa_statusPills",
			"statusReason": "nmaoLa_statusReason",
			"statusRow": "nmaoLa_statusRow",
			"step": "nmaoLa_step",
			"stepChip": "nmaoLa_stepChip",
			"stepIndex": "nmaoLa_stepIndex",
			"stepName": "nmaoLa_stepName",
			"stepWait": "nmaoLa_stepWait",
			"stepper": "nmaoLa_stepper",
			"stickyBtn": "nmaoLa_stickyBtn",
			"stickyCard": "nmaoLa_stickyCard",
			"stickyEmptyHint": "nmaoLa_stickyEmptyHint",
			"stickyEmptyTrigger": "nmaoLa_stickyEmptyTrigger",
			"stickyField": "nmaoLa_stickyField",
			"stickyForm": "nmaoLa_stickyForm",
			"stickyFormActions": "nmaoLa_stickyFormActions",
			"stickyHead": "nmaoLa_stickyHead",
			"stickyHeader": "nmaoLa_stickyHeader",
			"stickyIn": "nmaoLa_stickyIn",
			"stickyInput": "nmaoLa_stickyInput",
			"stickyList": "nmaoLa_stickyList",
			"stickyMeta": "nmaoLa_stickyMeta",
			"stickyPin": "nmaoLa_stickyPin",
			"stickyRow": "nmaoLa_stickyRow",
			"stickySource": "nmaoLa_stickySource",
			"stickyTitleRow": "nmaoLa_stickyTitleRow",
			"stickyTtl": "nmaoLa_stickyTtl",
			"summaryMeta": "nmaoLa_summaryMeta",
			"taskBadge": "nmaoLa_taskBadge",
			"taskGap": "nmaoLa_taskGap",
			"taskHint": "nmaoLa_taskHint",
			"taskItems": "nmaoLa_taskItems",
			"taskMeta": "nmaoLa_taskMeta",
			"taskRequirement": "nmaoLa_taskRequirement",
			"taskScore": "nmaoLa_taskScore",
			"taskSummary": "nmaoLa_taskSummary",
			"taskTitle": "nmaoLa_taskTitle",
			"toggle": "nmaoLa_toggle",
			"toolDot": "nmaoLa_toolDot",
			"tools": "nmaoLa_tools",
			"turnBadge": "nmaoLa_turnBadge",
			"usage": "nmaoLa_usage",
			"usageDetails": "nmaoLa_usageDetails",
			"usageHint": "nmaoLa_usageHint",
			"usageList": "nmaoLa_usageList",
			"warnCallout": "nmaoLa_warnCallout",
			"warnTag": "nmaoLa_warnTag"
		};
		//#endregion
		//#region src/panel/client/ToolUsage.tsx
		/** Compact per-name invocation counts using the shared SegmentedControl primitive. */
		/** Read-only counters with a turn/session SegmentedControl; per-tool breakdown stays collapsed by default. */
		function ToolUsage({ usage, turnMetrics, t }) {
			const [scope, setScope] = (0, react.useState)("current");
			const baseId = (0, react.useId)();
			const stats = usage?.[scope];
			const options = [{
				value: "current",
				label: t("thisTurn")
			}, {
				value: "session",
				label: t("wholeSession")
			}];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: LoopPanel_module_css_default.usage,
				"aria-label": t("toolUsage"),
				"data-tool-usage": true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: LoopPanel_module_css_default.sectionHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("toolUsage") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
							id: baseId,
							label: t("usageScope"),
							value: scope,
							options,
							onChange: setScope,
							className: LoopPanel_module_css_default.scopeSwitch
						})]
					}),
					turnMetrics && scope === "current" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LoopPanel_module_css_default.compactMetrics,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								t("steps"),
								" ",
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: turnMetrics.steps })
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "·" }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								t("calls"),
								" ",
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: turnMetrics.calls })
							] }),
							turnMetrics.failed > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "·" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: LoopPanel_module_css_default.metricWarn,
								children: [
									t("failures"),
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: turnMetrics.failed })
								]
							})] })
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						id: `${baseId}-${scope}-panel`,
						"aria-labelledby": `${baseId}-${scope}`,
						children: stats === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: LoopPanel_module_css_default.notice,
							children: t("usageUnavailable")
						}) : stats.tools.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: LoopPanel_module_css_default.notice,
							children: t("usageEmpty")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
							className: LoopPanel_module_css_default.usageDetails,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("usageByTool") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: LoopPanel_module_css_default.summaryMeta,
									children: [
										stats.total,
										" ",
										t("usageTimes"),
										" · ",
										stats.tools.length,
										" ",
										t("toolKinds"),
										stats.error > 0 ? ` · ${t("toolError")} ${stats.error}` : ""
									]
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
									className: LoopPanel_module_css_default.usageList,
									children: stats.tools.map((tool) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										"data-usage-tool": tool.name,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
											title: tool.name,
											children: tool.name
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [
											tool.total,
											" ",
											t("usageTimes")
										] })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
											t("success"),
											" ",
											tool.success,
											" · ",
											t("toolError"),
											" ",
											tool.error,
											tool.running > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
												" · ",
												t("pending"),
												" ",
												tool.running
											] }),
											tool.interrupted > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
												" · ",
												t("interruptedTool"),
												" ",
												tool.interrupted
											] })
										] })]
									}, tool.name))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LoopPanel_module_css_default.usageHint,
									children: t("usageHint")
								})
							]
						})
					})
				]
			});
		}
		//#endregion
		//#region src/panel/client/LoopPanel.tsx
		/** Right-sidebar Long-Task cockpit: job-truth status, in-place controls, live budgets and focused task checklist. */
		const terminalPhases = [
			"done",
			"aborted",
			"blocked",
			"error",
			"limited",
			"interrupted"
		];
		const failedPhases = [
			"aborted",
			"blocked",
			"error",
			"interrupted"
		];
		function percentage(rate) {
			return `${(rate * 100).toFixed(1)}%`;
		}
		function outcomeKey(outcome) {
			if (outcome === "progress") return "reviewProgress";
			if (outcome === "borderline") return "reviewBorderline";
			return outcome === "passed" ? "reviewPassed" : outcome === "repair" ? "reviewRepair" : outcome === "blocked" ? "reviewBlocked" : "reviewError";
		}
		function deriveCockpitStatus(job, flow, waitingUser, t) {
			if (job?.jobId) {
				if (job.planAwaitingConfirmation) return {
					dot: "warning",
					label: t("awaitingPlanConfirm"),
					tone: "warn"
				};
				if (job.phase === "paused") return {
					dot: "warning",
					label: t("jobPaused"),
					tone: "warn"
				};
				if (job.phase === "blocked") return {
					dot: "error",
					label: t("blocked"),
					tone: "error"
				};
				if (job.phase === "done") return {
					dot: "done",
					label: t((job.route === "coding" ? job.reviewEnabled : job.nonCodingMode === "independent") ? "jobAccepted" : "done"),
					tone: "done"
				};
				if (job.phase === "ended") return {
					dot: "idle",
					label: t("jobEnded"),
					tone: "idle"
				};
				if (job.phase === "active") {
					if (waitingUser) return {
						dot: "warning",
						label: t("waiting"),
						tone: "warn"
					};
					if (flow?.phase === "assessing") return {
						dot: "ongoing",
						label: t("assessing"),
						tone: "active"
					};
					if (flow?.phase === "tools") return {
						dot: "ongoing",
						label: t("tools"),
						tone: "active"
					};
					if (flow?.phase === "model") return {
						dot: "ongoing",
						label: t("model"),
						tone: "active"
					};
					return {
						dot: "ongoing",
						label: t("jobRunning"),
						tone: "active"
					};
				}
			}
			const terminal = flow !== void 0 && terminalPhases.includes(flow.phase);
			if (waitingUser && !terminal) return {
				dot: "warning",
				label: t("waiting"),
				tone: "warn"
			};
			const phase = flow?.phase ?? "idle";
			if (phase === "done") return {
				dot: "done",
				label: t("done"),
				tone: "done"
			};
			if (phase === "error" || phase === "blocked") return {
				dot: "error",
				label: t(phase),
				tone: "error"
			};
			if (phase === "limited") return {
				dot: "warning",
				label: t("limited"),
				tone: "warn"
			};
			if (phase === "idle" || phase === "aborted" || phase === "interrupted") return {
				dot: "idle",
				label: t(phase),
				tone: "idle"
			};
			return {
				dot: "ongoing",
				label: t(phase),
				tone: "active"
			};
		}
		function mergeChecklistItems(flow, job, latestReview, reviewCurrent) {
			const tasks = flow?.tasks ?? [];
			const acceptedById = new Map((job?.acceptances ?? []).map((a) => [a.taskId, a]));
			const invalidated = new Set([...job?.revalidating ?? [], ...job?.changes.map((c) => c.taskId) ?? []]);
			return tasks.map((task) => {
				const judged = latestReview?.items?.find((item) => item.id === task.id && item.status === task.status && item.title === task.title && item.requirement === task.requirement && item.result === task.result && JSON.stringify(item.evidenceIds) === JSON.stringify(task.evidenceIds));
				const durableAccepted = !invalidated.has(task.id) ? acceptedById.get(task.id) : void 0;
				const passed = Boolean(judged?.passed && !invalidated.has(task.id) || durableAccepted);
				const score = judged?.score ?? (durableAccepted?.score != null ? {
					rate: durableAccepted.score,
					signals: durableAccepted.signals
				} : null);
				const basis = durableAccepted?.basis ?? judged?.basis;
				const concerns = durableAccepted?.concerns ?? judged?.concerns;
				const hostFindings = durableAccepted?.hostFindings ?? judged?.hostFindings;
				const reason = judged?.reason ?? "";
				const reused = Boolean(judged?.reused || !judged && durableAccepted);
				const failedDimensions = judged?.failedDimensions;
				const testGuard = judged?.testGuard ?? durableAccepted?.testGuard;
				const staleScore = Boolean(judged?.score && !reviewCurrent && !durableAccepted);
				const freshDiagnosis = reviewCurrent && judged && (!invalidated.has(task.id) || !judged.passed && job?.revalidating.includes(task.id));
				const criteria = (freshDiagnosis ? judged.hostCriterionResults ?? judged.score?.criterionResults : void 0) ?? durableAccepted?.criterionResults;
				let visual = "unstarted";
				if (passed) visual = "passed";
				else if (freshDiagnosis && judged.hostCriterionResults?.some((row) => row.status === "unmet")) visual = "repair";
				else if (testGuard?.decision === "blocked" || testGuard?.decision === "review") visual = "repair";
				else if (freshDiagnosis && judged.basis === "deterministic") visual = "repair";
				else if (score !== null && !staleScore) visual = "repair";
				else if (task.status === "completed") visual = "awaiting";
				else if (task.status === "in_progress") visual = "working";
				return {
					...task,
					passed,
					basis,
					concerns,
					hostFindings,
					reason,
					score,
					reused,
					failedDimensions,
					testGuard,
					criteria,
					visual,
					staleScore
				};
			});
		}
		function LoopPanel({ sessionId, useProjection, useSession, useSessionStatus, useTabInfo, act, t }) {
			const job = useProjection("long-task-job");
			const flow = useProjection("claude-loop-flow");
			const usage = useProjection("claude-loop-tool-usage");
			const stickyView = useProjection("claude-loop-sticky");
			const waitingUser = useSessionStatus((snapshot) => snapshot.get(sessionId)?.pendingInteraction !== void 0);
			const { tab } = useTabInfo();
			const openState = useSession((session) => session.openState);
			const [busy, setBusy] = (0, react.useState)(false);
			const [actionError, setActionError] = (0, react.useState)("");
			const [detailsModalOpen, setDetailsModalOpen] = (0, react.useState)(false);
			const [extendOpen, setExtendOpen] = (0, react.useState)(false);
			const [extTools, setExtTools] = (0, react.useState)("");
			const [extMinutes, setExtMinutes] = (0, react.useState)("");
			const [extTokens, setExtTokens] = (0, react.useState)("");
			const [extCost, setExtCost] = (0, react.useState)("");
			const [extAssessments, setExtAssessments] = (0, react.useState)("");
			const [stickyEditing, setStickyEditing] = (0, react.useState)(false);
			const [stickyCurrent, setStickyCurrent] = (0, react.useState)("");
			const [stickyNext, setStickyNext] = (0, react.useState)("");
			const [stickyBlocked, setStickyBlocked] = (0, react.useState)("");
			const rawSticky = stickyView?.note ?? null;
			const hasRunningStep = Boolean(flow?.steps.some((step) => step.endedAt === null));
			const now = useLiveNow(Boolean(job?.phase === "active" || hasRunningStep || rawSticky !== null));
			const activeSticky = rawSticky && rawSticky.updatedAt > 0 && rawSticky.ttlMs > 0 && now - rawSticky.updatedAt < rawSticky.ttlMs ? rawSticky : null;
			const cockpitStatus = deriveCockpitStatus(job, flow, waitingUser, t);
			const hasActiveJob = Boolean(job?.jobId);
			const canEditSticky = Boolean(act && hasActiveJob && [
				"active",
				"paused",
				"blocked"
			].includes(job?.phase ?? ""));
			const isEmpty = !hasActiveJob && !activeSticky && (flow === void 0 || flow.turn === null);
			const sameJob = !flow?.jobId || !job?.jobId || flow.jobId === job.jobId;
			const currentReviews = sameJob ? flow?.reviews ?? [] : [];
			const latestReview = currentReviews.at(-1);
			const reviewCurrent = latestReview !== void 0 && (flow?.taskSeq == null || latestReview.seq >= flow.taskSeq);
			const items = mergeChecklistItems(sameJob ? flow : void 0, job, latestReview, reviewCurrent);
			const verifiedCount = items.filter((item) => item.passed).length;
			const currentTask = items.find((item) => !item.passed);
			const reviewerText = job?.jobId ? formatReviewerSummary(job, {
				routing: t("routingPending"),
				nonCoding: t("nonCodingDirect"),
				selfReview: t("primaryReview"),
				subagentReviewer: t("subagentReviewer")
			}) : "";
			const runJobAction = async (op) => {
				if (!act || !job?.jobId) return;
				setBusy(true);
				setActionError("");
				try {
					await act(op === "resume" ? {
						op: "resumeTurn",
						sessionId,
						jobId: job.jobId
					} : {
						op,
						sessionId
					});
				} catch (e) {
					setActionError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusy(false);
				}
			};
			const hasPositiveExtension = [
				extTools,
				extMinutes,
				extTokens,
				extCost,
				extAssessments
			].some((v) => Number(v) > 0);
			const submitExtend = async () => {
				if (!act || !hasPositiveExtension) return;
				setBusy(true);
				setActionError("");
				try {
					await act({
						op: "extend",
						sessionId,
						...Number(extTools) > 0 ? { toolCalls: Math.trunc(Number(extTools)) } : {},
						...Number(extMinutes) > 0 ? { minutes: Number(extMinutes) } : {},
						...Number(extTokens) > 0 ? { modelTokens: Math.trunc(Number(extTokens)) } : {},
						...Number(extCost) > 0 ? { cost: Number(extCost) } : {},
						...Number(extAssessments) > 0 ? { assessments: Math.trunc(Number(extAssessments)) } : {}
					});
					setExtendOpen(false);
					setExtTools("");
					setExtMinutes("");
					setExtTokens("");
					setExtCost("");
					setExtAssessments("");
				} catch (e) {
					setActionError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusy(false);
				}
			};
			const handleExportReport = () => {
				if (!job?.jobId) return;
				const md = buildAcceptanceReport(job, cockpitStatus.label, reviewerText, Date.now(), {
					heading: t("reportHeading"),
					jobId: t("reportJobId"),
					status: t("reportStatus"),
					routeAndReviewer: t("reportRoute"),
					threshold: t("threshold"),
					elapsed: t("reportElapsed"),
					toolCalls: t("reportTools"),
					tokens: t("reportTokens"),
					cost: t("reportCost"),
					testGuard: t("reportTestGuard"),
					assessments: t("reportAssessments"),
					acceptedHeading: t("reportAccepted"),
					none: t("reportNone"),
					changesHeading: t("reportChanges"),
					reasonHeading: t("reason"),
					advisoryHeading: t("advisoryHeading"),
					decisionName: (basis) => t(`decision_${basis}`),
					criterionLabel: (key) => t(key),
					pathsLabel: t("reportPaths"),
					signalHeading: t("signalReports"),
					signalName: (name) => signalLabel(name, t)
				}, flow);
				downloadMarkdown(`long-task-${job.jobId}.md`, md);
			};
			const openStickyEditor = () => {
				setActionError("");
				setStickyCurrent(activeSticky?.current ?? "");
				setStickyNext(activeSticky?.next ?? "");
				setStickyBlocked(activeSticky?.blocked ?? "");
				setStickyEditing(true);
			};
			const submitSticky = async () => {
				if (!act) return;
				setBusy(true);
				setActionError("");
				try {
					await act({
						op: "setSticky",
						sessionId,
						current: stickyCurrent.trim(),
						next: stickyNext.trim(),
						blocked: stickyBlocked.trim()
					});
					setStickyEditing(false);
				} catch (e) {
					setActionError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusy(false);
				}
			};
			const clearSticky = async () => {
				if (!act) return;
				setBusy(true);
				setActionError("");
				try {
					await act({
						op: "clearSticky",
						sessionId
					});
					setStickyEditing(false);
				} catch (e) {
					setActionError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusy(false);
				}
			};
			const showCompletionBanner = Boolean(job?.phase === "done" && (job.route === "coding" ? job.reviewEnabled : job.nonCodingMode !== "direct") || !job?.jobId && latestReview?.stage === "overall" && latestReview.outcome === "passed" && flow?.phase === "done");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
				className: LoopPanel_module_css_default.panel,
				"aria-label": t("title"),
				"data-loop-panel": true,
				"data-job-phase": job?.phase ?? "none",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: LoopPanel_module_css_default.stickyHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.headerMain,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: LoopPanel_module_css_default.brandGlyph,
									"data-spinning": cockpitStatus.tone === "active" || void 0,
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
										viewBox: "0 0 16 16",
										width: "14",
										height: "14",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.65",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13.2 8a5.2 5.2 0 0 1-8.9 3.65M2.8 8a5.2 5.2 0 0 1 8.9-3.65" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12.2 2.4v2.3H9.9M3.8 13.6v-2.3h2.3" })]
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("title") }),
								flow?.turn != null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: LoopPanel_module_css_default.turnBadge,
									children: [
										t("turn"),
										" ",
										flow.turn
									]
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							className: LoopPanel_module_css_default.close,
							type: "button",
							onClick: () => tab.actions.close(),
							"aria-label": t("closePanel"),
							children: "×"
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: LoopPanel_module_css_default.statusCard,
						"data-tone": cockpitStatus.tone,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LoopPanel_module_css_default.statusRow,
								role: "status",
								"aria-live": "polite",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, {
										state: cockpitStatus.dot,
										size: cockpitStatus.dot === "ongoing" ? 12 : 9
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
										className: LoopPanel_module_css_default.statusLabel,
										children: cockpitStatus.label
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LoopPanel_module_css_default.statusPills,
										children: [job?.testGuard && job.testGuard !== "off" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: LoopPanel_module_css_default.guardTag,
											"data-mode": job.testGuard,
											title: t("testGuardLabel"),
											children: [
												t("testGuardLabel"),
												" · ",
												job.testGuard
											]
										}), reviewerText && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.reviewerTag,
											children: reviewerText
										})]
									})
								]
							}),
							job?.reason && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LoopPanel_module_css_default.statusReason,
								children: job.reason
							}),
							job && hasUncertainActions(job, flow) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LoopPanel_module_css_default.warnCallout,
								role: "alert",
								children: t("uncertainNotice")
							}),
							job && job.changes.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: LoopPanel_module_css_default.warnCallout,
								children: [
									t("changedNotice"),
									": ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: job.changes.map((c) => c.taskId).join(", ") })
								]
							}),
							act && job?.jobId && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LoopPanel_module_css_default.actionBar,
								children: [
									(job.phase === "paused" || job.phase === "blocked") && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										disabled: busy,
										onClick: () => void runJobAction("resume"),
										children: t(job.planAwaitingConfirmation ? "confirmAndContinue" : "continueTask")
									}),
									job.phase === "active" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										variant: "outline",
										disabled: busy,
										onClick: () => void runJobAction("pause"),
										children: t("pauseTask")
									}),
									hasUncertainActions(job, flow) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										variant: "outline",
										disabled: busy,
										onClick: () => void runJobAction("acknowledge"),
										children: t("ackUncertain")
									}),
									[
										"active",
										"paused",
										"blocked"
									].includes(job.phase) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										variant: "outline",
										disabled: busy,
										onClick: () => {
											setActionError("");
											setExtendOpen(true);
										},
										children: t("extendBudget")
									})
								]
							}),
							actionError && !extendOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LoopPanel_module_css_default.inlineError,
								role: "alert",
								children: actionError
							})
						]
					}),
					flow === void 0 && !hasActiveJob ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: LoopPanel_module_css_default.emptyState,
						children: t(openState === "loading" || openState === "cold" ? "loading" : openState === "error" ? "historyError" : "unavailable")
					}) : isEmpty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: LoopPanel_module_css_default.emptyState,
						children: t("empty")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						showCompletionBanner && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: LoopPanel_module_css_default.completionBanner,
							"data-completion-banner": "",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: LoopPanel_module_css_default.completionBannerHead,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, {
											state: "done",
											size: 10
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("completionNoticeTitle") }),
										latestReview?.basis === "deterministic" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.bannerScore,
											children: t("decision_deterministic")
										}) : latestReview?.score != null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.bannerScore,
											children: percentage(latestReview.score.rate)
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("completionPurpose") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: LoopPanel_module_css_default.actionBar,
									children: [items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => setDetailsModalOpen(true),
										children: t("viewDetails")
									}), job?.jobId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: handleExportReport,
										children: t("exportReport")
									})]
								})
							]
						}),
						(activeSticky !== null || stickyEditing || canEditSticky) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
							className: LoopPanel_module_css_default.stickyCard,
							"data-sticky-card": activeSticky ? "active" : stickyEditing ? "editing" : "empty",
							"aria-label": t("stickyTitle"),
							children: stickyEditing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LoopPanel_module_css_default.stickyForm,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: LoopPanel_module_css_default.stickyHead,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: LoopPanel_module_css_default.stickyTitleRow,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: LoopPanel_module_css_default.stickyPin,
												"aria-hidden": "true",
												children: "📌"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("stickyTitle") })]
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: LoopPanel_module_css_default.stickyField,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("stickyCurrent") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: LoopPanel_module_css_default.stickyInput,
											type: "text",
											maxLength: 240,
											placeholder: t("stickyCurrentPlaceholder"),
											value: stickyCurrent,
											onChange: (e) => setStickyCurrent(e.target.value)
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: LoopPanel_module_css_default.stickyField,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("stickyNext") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: LoopPanel_module_css_default.stickyInput,
											type: "text",
											maxLength: 240,
											placeholder: t("stickyNextPlaceholder"),
											value: stickyNext,
											onChange: (e) => setStickyNext(e.target.value)
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: LoopPanel_module_css_default.stickyField,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("stickyBlocked") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: LoopPanel_module_css_default.stickyInput,
											type: "text",
											maxLength: 240,
											placeholder: t("stickyBlockedPlaceholder"),
											value: stickyBlocked,
											onChange: (e) => setStickyBlocked(e.target.value)
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LoopPanel_module_css_default.stickyFormActions,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
											variant: "outline",
											size: "sm",
											disabled: busy,
											onClick: () => setStickyEditing(false),
											children: t("stickyCancel")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
											size: "sm",
											disabled: busy,
											onClick: () => void submitSticky(),
											children: t("stickySave")
										})]
									})
								]
							}) : activeSticky !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LoopPanel_module_css_default.stickyHead,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: LoopPanel_module_css_default.stickyTitleRow,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.stickyPin,
											"aria-hidden": "true",
											children: "📌"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("stickyTitle") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.stickySource,
											"data-source": activeSticky.source,
											children: t(activeSticky.source === "user" ? "stickySourceUser" : "stickySourceModel")
										})
									]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: LoopPanel_module_css_default.stickyMeta,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: LoopPanel_module_css_default.stickyTtl,
										children: [
											t("stickyRemaining"),
											" ",
											Math.max(1, Math.ceil(Math.max(0, activeSticky.ttlMs - (now - activeSticky.updatedAt)) / 6e4)),
											"m"
										]
									}), act && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: LoopPanel_module_css_default.stickyBtn,
										disabled: busy,
										onClick: openStickyEditor,
										children: t("stickyEdit")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: LoopPanel_module_css_default.stickyBtn,
										disabled: busy,
										onClick: () => void clearSticky(),
										children: t("stickyClear")
									})] })]
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
								className: LoopPanel_module_css_default.stickyList,
								children: [
									activeSticky.current && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LoopPanel_module_css_default.stickyRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("stickyCurrent") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: activeSticky.current })]
									}),
									activeSticky.next && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LoopPanel_module_css_default.stickyRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("stickyNext") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: activeSticky.next })]
									}),
									activeSticky.blocked && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LoopPanel_module_css_default.stickyRow,
										"data-blocked": "true",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("stickyBlocked") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: activeSticky.blocked })]
									})
								]
							})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: LoopPanel_module_css_default.stickyEmptyTrigger,
								disabled: busy,
								onClick: openStickyEditor,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: LoopPanel_module_css_default.stickyPin,
										"aria-hidden": "true",
										children: "📌"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("stickyAdd") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: LoopPanel_module_css_default.stickyEmptyHint,
										children: t("stickyHint")
									})
								]
							})
						}),
						flow && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompactStepper, {
							flow,
							job,
							waiting: waitingUser,
							t
						}),
						job?.jobId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BudgetMeter, {
							job,
							now,
							t
						}),
						flow?.taskKind === "coding" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: LoopPanel_module_css_default.planInfo,
							"aria-label": t("planSource"),
							children: [
								flow.reviewMode === "laya" && (flow.plan === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LoopPanel_module_css_default.planPending,
									children: t("planAwaiting")
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
									className: LoopPanel_module_css_default.planDetails,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
											t("planSource"),
											" · ",
											t("planRevision"),
											" ",
											flow.plan.revision
										] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.summaryMeta,
											children: flow.plan.goal
										})] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: LoopPanel_module_css_default.planBody,
											children: flow.plan.goal
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
											className: LoopPanel_module_css_default.planPath,
											children: flow.plan.path
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
											className: LoopPanel_module_css_default.planBody,
											children: [
												t("planScope"),
												" · ",
												flow.plan.scope
											]
										})
									]
								})),
								flow.planError !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: LoopPanel_module_css_default.inlineError,
									role: "alert",
									children: [
										t("planInvalid"),
										" · ",
										flow.planError
									]
								}),
								flow.exception !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: LoopPanel_module_css_default.warnCallout,
									children: [
										t("exceptionNotice"),
										" · ",
										flow.exception.taskId,
										" · ",
										flow.exception.summary
									]
								})
							]
						}),
						items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TaskChecklist, {
							items,
							verifiedCount,
							gates: job?.signalGates ?? {},
							currentTaskId: currentTask?.id ?? null,
							t
						}),
						(latestReview !== void 0 || items.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AssessmentSummary, {
							latestReview,
							reviewCurrent,
							threshold: job?.threshold ?? latestReview?.threshold ?? 70,
							criteriaCurrent: reviewCurrent && !(job?.revalidating.length || job?.changes.length) || latestReview !== void 0 && flow?.reopenedByReviewSeq === latestReview.seq,
							reviews: currentReviews,
							gates: job?.signalGates ?? {},
							omittedReviews: flow?.omittedReviews ?? 0,
							t
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolUsage, {
							usage,
							turnMetrics: flow ? {
								steps: flow.totalSteps,
								calls: flow.totalCalls,
								failed: flow.failedCalls
							} : void 0,
							t
						}),
						flow && flow.steps.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
							className: LoopPanel_module_css_default.history,
							"aria-label": t("timeline"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("timeline") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								flow.totalSteps,
								" ",
								t("historySteps")
							] })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LoopPanel_module_css_default.historyBody,
								children: [flow.omittedSteps > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: LoopPanel_module_css_default.notice,
									children: [
										t("omitted"),
										" · ",
										flow.omittedSteps
									]
								}), flow.steps.map((step) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
									className: LoopPanel_module_css_default.step,
									open: step.endedAt === null,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
											t("step"),
											" ",
											step.number
										] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: formatStepDuration(step.startedAt, step.endedAt, now, t("seconds")) })] }),
										step.finishReason !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LoopPanel_module_css_default.finishReason,
											children: t(step.finishReason === "tool-calls" ? "requestedTools" : step.finishReason === "max-tokens" ? "limited" : "responseEnded")
										}),
										step.tools.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: LoopPanel_module_css_default.noTools,
											children: t("stepNoTools")
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
											className: LoopPanel_module_css_default.tools,
											children: step.tools.map((tool) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
												"data-tool-status": tool.status,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: LoopPanel_module_css_default.toolDot,
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
														title: tool.name,
														children: tool.name
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(tool.status === "running" ? "pending" : tool.status === "error" ? "toolError" : tool.status === "interrupted" ? "interruptedTool" : "success") })
												]
											}, tool.id))
										})
									]
								}, step.number))]
							})]
						})
					] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", {
						className: LoopPanel_module_css_default.footer,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("source") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("modelOnly") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
						open: detailsModalOpen,
						onClose: () => setDetailsModalOpen(false),
						title: t("completionNoticeTitle"),
						closeLabel: t("closeModal"),
						description: t("completionPurpose"),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.modalFooter,
							children: [job?.jobId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: handleExportReport,
								children: t("exportReport")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								"data-modal-autofocus": true,
								onClick: () => setDetailsModalOpen(false),
								children: t("closeModal")
							})]
						}),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.modalDetails,
							children: [
								latestReview && (latestReview.basis || latestReview.score != null) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: LoopPanel_module_css_default.modalOverallRow,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("overallCompletion") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: latestReview.basis ? t(`decision_${latestReview.basis}`) : percentage(latestReview.score.rate) }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(outcomeKey(latestReview.outcome)) })
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: LoopPanel_module_css_default.modalItemList,
									children: items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										"data-passed": item.passed,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
											item.id,
											" · ",
											item.title
										] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: item.basis ? `${t(`decision_${item.basis}`)} · ${t(visualLabelKey(item.visual))}` : item.score === null ? t(item.visual === "awaiting" ? "awaitingApproval" : item.visual === "working" ? "working" : "unstarted") : `${percentage(item.score.rate)} · ${t(item.passed ? "reviewPassed" : "reviewRepair")}` })]
									}, item.id))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdvisoryNotes, {
									concerns: [...items.flatMap((item) => (item.concerns ?? []).map((note) => `${item.id} · ${note}`)), ...latestReview?.stage === "overall" ? latestReview.concerns ?? [] : []],
									t
								})
							]
						})
					}),
					act && job?.jobId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
						open: extendOpen,
						onClose: () => {
							if (!busy) {
								setExtendOpen(false);
								setActionError("");
							}
						},
						title: t("extendBudget"),
						closeLabel: t("closeModal"),
						description: t("extendModalHint"),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.modalFooter,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: () => {
									setExtendOpen(false);
									setActionError("");
								},
								children: t("extendCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								disabled: busy || !hasPositiveExtension,
								onClick: () => void submitExtend(),
								children: t("extendSave")
							})]
						}),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.modalForm,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LoopPanel_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendTools") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										"data-modal-autofocus": true,
										className: LoopPanel_module_css_default.modalInput,
										type: "number",
										min: "0",
										step: "1",
										placeholder: "0",
										value: extTools,
										onChange: (e) => setExtTools(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LoopPanel_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendMinutes") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LoopPanel_module_css_default.modalInput,
										type: "number",
										min: "0",
										step: "1",
										placeholder: "0",
										value: extMinutes,
										onChange: (e) => setExtMinutes(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LoopPanel_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendTokens") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LoopPanel_module_css_default.modalInput,
										type: "number",
										min: "0",
										step: "1000",
										placeholder: "0",
										value: extTokens,
										onChange: (e) => setExtTokens(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LoopPanel_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendCost") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LoopPanel_module_css_default.modalInput,
										type: "number",
										min: "0",
										step: "0.01",
										placeholder: "0",
										value: extCost,
										onChange: (e) => setExtCost(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LoopPanel_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendAssessments") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LoopPanel_module_css_default.modalInput,
										type: "number",
										min: "0",
										step: "1",
										placeholder: "0",
										value: extAssessments,
										onChange: (e) => setExtAssessments(e.target.value)
									})]
								}),
								actionError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									role: "alert",
									className: LoopPanel_module_css_default.inlineError,
									children: actionError
								})
							]
						})
					})
				]
			});
		}
		function CompactStepper({ flow, job, waiting, t }) {
			const stages = [
				{
					key: "input",
					hint: "inputHint",
					phase: "input"
				},
				{
					key: "model",
					hint: "modelHint",
					phase: "model"
				},
				{
					key: "tools",
					hint: "toolsHint",
					phase: "tools"
				},
				{
					key: "feedback",
					hint: "feedbackHint",
					phase: "feedback"
				},
				...flow.reviewMode === "skip" ? [] : [{
					key: flow.reviewMode === "self" ? "primaryReview" : "assessing",
					hint: "assessmentStageHint",
					phase: "assessing"
				}],
				{
					key: "decision",
					hint: "decisionHint",
					phase: "done"
				}
			];
			const abnormal = failedPhases.includes(flow.phase) || job?.phase === "blocked";
			const terminal = terminalPhases.includes(flow.phase);
			const activeIndex = terminal ? stages.length - 1 : stages.findIndex((stage) => stage.phase === flow.phase);
			const turnToolsSkipped = flow.turn !== null && flow.totalCalls === 0 && flow.endedAt !== null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
				className: LoopPanel_module_css_default.stepper,
				"aria-label": t("title"),
				"data-compact-stepper": "",
				children: stages.map((stage, index) => {
					const skipped = (stage.phase === "tools" || stage.phase === "feedback") && turnToolsSkipped;
					const isCurrent = activeIndex === index && flow.turn !== null;
					const isPassed = !abnormal && flow.turn !== null && index < activeIndex && !skipped;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: LoopPanel_module_css_default.stepChip,
						"data-current": isCurrent || void 0,
						"data-passed": isPassed || void 0,
						"data-abnormal": isCurrent && abnormal || void 0,
						"aria-current": isCurrent ? "step" : void 0,
						title: t(skipped ? "noTools" : stage.hint),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: LoopPanel_module_css_default.stepIndex,
								children: index + 1
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: LoopPanel_module_css_default.stepName,
								children: t(stage.key)
							}),
							isCurrent && waiting && !terminal && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: LoopPanel_module_css_default.stepWait,
								"aria-hidden": "true",
								children: "◷"
							})
						]
					}, stage.key);
				})
			});
		}
		function BudgetMeter({ job, now, t }) {
			const limits = effectiveJobLimits(job);
			const elapsedMs = jobLiveElapsedMs(job, now);
			const totalTokens = job.inputTokens + job.outputTokens;
			if (!limits) return null;
			const timeRatio = limits.minutes > 0 ? Math.min(1, elapsedMs / (limits.minutes * 6e4)) : 0;
			const toolRatio = limits.toolCalls > 0 ? Math.min(1, job.toolCalls / limits.toolCalls) : 0;
			const tokenRatio = limits.modelTokens > 0 ? Math.min(1, totalTokens / limits.modelTokens) : 0;
			const reviewRatio = limits.assessments > 0 ? Math.min(1, job.assessments / limits.assessments) : 0;
			const costUsed = estimatedCostUsed(job);
			const showCost = limits.cost > 0 || costUsed !== null;
			const costRatio = limits.cost > 0 && costUsed !== null ? Math.min(1, costUsed / limits.cost) : 0;
			const costValue = costUsed === null ? limits.cost > 0 ? `— / ${formatCostAmount(limits.cost)}` : "—" : limits.cost > 0 ? `${formatCostAmount(costUsed)} / ${formatCostAmount(limits.cost)}` : formatCostAmount(costUsed);
			const cells = [
				{
					key: "time",
					label: t("budgetTime"),
					value: `${formatElapsedClock(elapsedMs)} / ${limits.minutes}m`,
					ratio: timeRatio
				},
				{
					key: "tools",
					label: t("budgetTools"),
					value: `${job.toolCalls} / ${limits.toolCalls}`,
					ratio: toolRatio
				},
				{
					key: "tokens",
					label: t("budgetTokens"),
					value: `${formatCompactCount(totalTokens)} / ${formatCompactCount(limits.modelTokens)}`,
					ratio: tokenRatio
				},
				{
					key: "reviews",
					label: t("budgetReviews"),
					value: `${job.assessments} / ${limits.assessments}`,
					ratio: reviewRatio
				},
				...showCost ? [{
					key: "cost",
					label: t("budgetCost"),
					value: costValue,
					ratio: costRatio,
					full: true
				}] : []
			];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: LoopPanel_module_css_default.budgetSection,
				"aria-label": t("budgetSection"),
				"data-budget-meter": "",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
					className: LoopPanel_module_css_default.sectionHeader,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("budgetSection") }), job.budget?.warned80 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: LoopPanel_module_css_default.warnTag,
						children: t("budgetWarn80")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: LoopPanel_module_css_default.budgetGrid,
					children: cells.map((cell) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LoopPanel_module_css_default.budgetCell,
						"data-warn": cell.ratio >= .8 || void 0,
						"data-full": cell.full || void 0,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.budgetCellTop,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: cell.label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: cell.value })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: LoopPanel_module_css_default.meterTrack,
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: LoopPanel_module_css_default.meterFill,
								style: { width: `${Math.round(cell.ratio * 100)}%` }
							})
						})]
					}, cell.key))
				})]
			});
		}
		function TaskChecklist({ items, verifiedCount, currentTaskId, gates, t }) {
			const collapseApproved = items.length > 8 && verifiedCount > 3;
			const activeOrPending = collapseApproved ? items.filter((item) => !item.passed) : items;
			const collapsedPassed = collapseApproved ? items.filter((item) => item.passed) : [];
			const progressPct = Math.round(verifiedCount / items.length * 100);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: LoopPanel_module_css_default.taskSummary,
				"aria-label": t("taskSummary"),
				"data-task-checklist": "",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: LoopPanel_module_css_default.sectionHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("taskSummary") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: LoopPanel_module_css_default.checklistRatio,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [
									verifiedCount,
									"/",
									items.length
								] }),
								" ",
								t("verifiedItems"),
								" (",
								progressPct,
								"%)"
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: LoopPanel_module_css_default.meterTrack,
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: LoopPanel_module_css_default.meterFillDone,
							style: { width: `${progressPct}%` }
						})
					}),
					collapsedPassed.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
						className: LoopPanel_module_css_default.collapsedGroup,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
							t("completedGroup"),
							" (",
							collapsedPassed.length,
							")"
						] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TaskRows, {
							gates,
							items: collapsedPassed,
							currentTaskId: null,
							t
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TaskRows, {
						gates,
						items: activeOrPending,
						currentTaskId,
						t
					})
				]
			});
		}
		function visualLabelKey(visual) {
			switch (visual) {
				case "passed": return "reviewPassed";
				case "repair": return "reviewRepair";
				case "awaiting": return "awaitingApproval";
				case "working": return "working";
				case "unstarted": return "unstarted";
			}
		}
		function TaskRows({ items, currentTaskId, gates, t }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: LoopPanel_module_css_default.taskItems,
				children: items.map((item) => {
					const isCurrent = item.id === currentTaskId;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
						"data-passed": item.passed,
						"data-visual": item.visual,
						"data-current-task": isCurrent || void 0,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
							open: isCurrent || item.visual === "repair",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: LoopPanel_module_css_default.taskTitle,
										children: [
											item.id,
											" · ",
											item.title
										]
									}),
									item.basis && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: LoopPanel_module_css_default.taskBadge,
										children: t(`decision_${item.basis}`)
									}),
									item.score !== null && item.basis !== "deterministic" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", {
										className: LoopPanel_module_css_default.taskScore,
										children: [percentage(item.score.rate), item.staleScore ? ` (${t("previousScoreTag")})` : ""]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: LoopPanel_module_css_default.taskBadge,
										children: t(visualLabelKey(item.visual))
									})
								] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LoopPanel_module_css_default.taskRequirement,
									children: item.requirement
								}),
								item.result.trim() !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: LoopPanel_module_css_default.taskMeta,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [t("deliveredNote"), ":"] }),
										" ",
										item.result
									]
								}),
								item.evidenceIds.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: LoopPanel_module_css_default.taskMeta,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [t("citedReceipts"), ":"] }),
										" #",
										item.evidenceIds.join(", #")
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CriterionList, {
									rows: item.criteria,
									t
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdvisoryNotes, {
									concerns: item.concerns,
									t
								}),
								item.hostFindings?.filter((finding) => finding.text !== item.reason && finding.level !== "block").map((finding) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LoopPanel_module_css_default.taskMeta,
									children: finding.text
								}, finding.code + finding.text)),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SignalList, {
									signals: item.score?.signals,
									gates,
									t
								}),
								item.failedDimensions && item.failedDimensions.length > 0 && !item.passed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: LoopPanel_module_css_default.failedDimList,
									"data-failed-dimensions": "",
									children: item.failedDimensions.map((d) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: LoopPanel_module_css_default.failedDimPill,
										children: [
											t(d.dim),
											" ",
											(d.score * 100).toFixed(0),
											"% < ",
											(d.floor * 100).toFixed(0),
											"%"
										]
									}, d.dim))
								}),
								item.testGuard && (item.testGuard.decision === "blocked" || item.testGuard.decision === "review" || item.testGuard.declaredEdits.length > 0 || item.testGuard.addedTests.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: LoopPanel_module_css_default.guardChipRow,
									"data-test-guard": item.testGuard.decision,
									children: [
										item.testGuard.decision === "blocked" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: LoopPanel_module_css_default.guardChip,
											"data-tone": "error",
											children: [
												t("testGuardLabel"),
												" · ",
												t("testGuardBlocked")
											]
										}),
										item.testGuard.decision === "review" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: LoopPanel_module_css_default.guardChip,
											"data-tone": "warn",
											children: [
												t("testGuardLabel"),
												" · ",
												t("testGuardReview")
											]
										}),
										item.testGuard.declaredEdits.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: LoopPanel_module_css_default.guardChip,
											"data-tone": "info",
											children: [
												t("testGuardDeclared"),
												" (",
												item.testGuard.declaredEdits.length,
												")"
											]
										}),
										item.testGuard.addedTests.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: LoopPanel_module_css_default.guardChip,
											"data-tone": "ok",
											children: [
												t("testGuardAdded"),
												" +",
												item.testGuard.addedTests.length
											]
										})
									]
								}),
								item.reused && item.passed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LoopPanel_module_css_default.taskHint,
									children: t("reusedAssessment")
								}),
								!item.passed && !item.criteria?.some((row) => "detail" in row && row.detail === item.reason) && (item.reason.trim() !== "" || item.score?.gap !== void 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LoopPanel_module_css_default.taskGap,
									children: item.reason.trim() !== "" && !item.reason.startsWith("This task is not completed") && !item.reason.startsWith("Awaiting item assessment") ? item.reason : item.score?.gap ? t(`gap_${item.score.gap}`) : ""
								})
							]
						})
					}, item.id);
				})
			});
		}
		function AdvisoryNotes({ concerns, t }) {
			if (!concerns?.length) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: LoopPanel_module_css_default.taskMeta,
				"data-advisory": "",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("advisoryHeading") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", { children: concerns.map((note) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: note }, note)) })]
			});
		}
		function CriterionList({ rows, t }) {
			if (!rows?.length) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: LoopPanel_module_css_default.criteria,
				"aria-label": t("criterionHeading"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: t("criterionHeading") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", { children: rows.map((row, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: LoopPanel_module_css_default.criterionText,
						children: row.requirement
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LoopPanel_module_css_default.criterionMeta,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							"data-status": row.status,
							children: t(`criterion_${row.status}`)
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(row.source === "host" ? "criterionHost" : "criterionModel") })]
					}),
					"reason" in row && row.reason && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t(`criterion_${row.reason}`) }),
					"detail" in row && row.detail && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CriterionDetail, {
						detail: row.detail,
						t
					}),
					"checks" in row && row.checks?.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("criterionTests") }), row.checks.map((check) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: check.file }) }), check.tests.map((name, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: name }, i))] }, check.file))] }) : null
				] }, index)) })]
			});
		}
		function CriterionDetail({ detail, t }) {
			if (detail.split("\n").length <= 4) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: detail });
			const failed = detail.match(/^\s*not ok \d+ - (.+)$/m)?.[1];
			const actual = detail.match(/^\s*actual: .+$/m)?.[0].trim();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: [
				failed,
				detail.match(/^\s*expected: .+$/m)?.[0].trim(),
				actual
			].filter(Boolean).join(" · ") || detail.split("\n")[0] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("criterionOutput") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: detail })] })] });
		}
		function SignalList({ signals, gates, t }) {
			if (!signals?.length) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: LoopPanel_module_css_default.dimensionList,
				role: "group",
				"aria-label": t("signalReports"),
				children: signals.map(({ name, rate }) => {
					const floor = Object.hasOwn(gates, name) ? gates[name] : void 0;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LoopPanel_module_css_default.dimensionRow,
						"data-low": rate < (floor ?? .5) || void 0,
						"data-gated": floor !== void 0 || void 0,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: signalLabel(name, t) }), floor !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("small", { children: [
								" · ",
								t("signalMinimum"),
								" ",
								Math.round(floor * 100),
								"%"
							] })] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: LoopPanel_module_css_default.meterTrack,
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: LoopPanel_module_css_default.meterFill,
									style: { width: `${rate * 100}%` }
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [Math.round(rate * 100), "%"] })
						]
					}, name);
				})
			});
		}
		function AssessmentSummary({ latestReview, reviewCurrent, threshold, reviews, criteriaCurrent, omittedReviews, gates, t }) {
			const overallScore = latestReview?.stage === "overall" && reviewCurrent ? latestReview.score : null;
			const dimensions = latestReview?.score?.dimensions ?? [];
			const basis = reviewCurrent && latestReview?.stage === "overall" ? latestReview.basis : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: LoopPanel_module_css_default.assessmentBox,
				"aria-label": t("overallCompletion"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LoopPanel_module_css_default.completion,
						"data-outcome": latestReview?.outcome,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t("overallCompletion"), basis !== "deterministic" && ` (${t("threshold")} ${threshold}%)`] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: basis === "deterministic" ? t("decision_deterministic") : overallScore != null ? percentage(overallScore.rate) : t(latestReview?.outcome === "error" ? "notScored" : "awaitingOverall") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: LoopPanel_module_css_default.reviewOutcome,
								children: latestReview === void 0 || !reviewCurrent ? t("noAssessment") : t(outcomeKey(latestReview.outcome))
							})
						]
					}),
					latestReview?.error && (reviewCurrent || criteriaCurrent) && !(criteriaCurrent && latestReview.stage === "overall" && latestReview.hostCriterionResults?.length) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: LoopPanel_module_css_default.inlineError,
						role: "alert",
						children: latestReview.error
					}),
					basis === "deterministic" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdvisoryNotes, {
						concerns: latestReview?.concerns,
						t
					}),
					dimensions.length > 0 && reviewCurrent && basis !== "deterministic" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: LoopPanel_module_css_default.dimensionList,
						children: dimensions.map((dim) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LoopPanel_module_css_default.dimensionRow,
							"data-low": dim.rate < .5 || void 0,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(dim.name) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: LoopPanel_module_css_default.meterTrack,
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: LoopPanel_module_css_default.meterFill,
										style: { width: `${Math.round(dim.rate * 100)}%` }
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: percentage(dim.rate) })
							]
						}, dim.name))
					}),
					criteriaCurrent && latestReview?.stage === "overall" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CriterionList, {
						rows: latestReview.hostCriterionResults ?? overallScore?.criterionResults,
						t
					}),
					reviewCurrent && latestReview?.stage === "overall" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SignalList, {
						signals: overallScore?.signals,
						gates,
						t
					}),
					reviews.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
						className: LoopPanel_module_css_default.reviewHistory,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("assessments") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: LoopPanel_module_css_default.summaryMeta,
								children: [
									reviews.length,
									" ",
									t("assessmentCount")
								]
							})] }),
							omittedReviews > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: LoopPanel_module_css_default.notice,
								children: [
									t("omittedReviews"),
									": ",
									omittedReviews
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
								className: LoopPanel_module_css_default.reviewHistoryList,
								children: [...reviews].reverse().map((rev) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
									"data-outcome": rev.outcome,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
											t("turn"),
											" ",
											rev.turn,
											" · ",
											rev.stage === "overall" ? t("overallCompletion") : t("taskReview")
										] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: rev.score ? percentage(rev.score.rate) : "—" }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(outcomeKey(rev.outcome)) })
									]
								}, rev.seq))
							})
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/criterion-labels.ts
		const criterionEn = {
			criterionHeading: "Review by requirement",
			criterion_satisfied: "Satisfied",
			criterion_unmet: "Unmet",
			criterion_insufficient: "Insufficient evidence",
			criterion_unbound_evidence: "No independent check is linked to this requirement.",
			criterion_incomplete_evidence: "The linked evidence was incomplete or did not reach Laya in full.",
			criterion_unanswered: "Laya returned no usable answer for this requirement.",
			criterion_question_budget: "This requirement exceeded the review input or response budget.",
			criterion_low_confidence: "Laya flagged its answer as uncertain.",
			criterionOutput: "View check output",
			criterionTests: "Tests run for this requirement",
			criterionModel: "Laya estimate",
			criterionHost: "Host check"
		};
		const criterionZh = {
			criterionHeading: "逐条验收",
			criterion_satisfied: "满足",
			criterion_unmet: "不满足",
			criterion_insufficient: "证据不足",
			criterion_unbound_evidence: "缺少与这条要求对应的独立验收回执。",
			criterion_incomplete_evidence: "本次交给 Laya 的证据缺少这条要求的完整检查记录。",
			criterion_unanswered: "Laya 没有返回这条要求的有效判断。",
			criterion_question_budget: "本次验收的输入或回包额度未能容纳这条要求。",
			criterion_low_confidence: "Laya 将这条判断标为低置信度。",
			criterionOutput: "查看检查输出",
			criterionTests: "查看已执行的测试",
			criterionModel: "Laya 判断（参考）",
			criterionHost: "宿主检查"
		};
		//#endregion
		//#region src/panel/client/locales.ts
		/** Copy for the right-sidebar Long-Task cockpit, stages and completion reviews. */
		const en$2 = {
			...criterionEn,
			...signalEn,
			signalReports: "Acceptance signals",
			signalMinimum: "Minimum",
			title: "Auto-Loop",
			guideDesc: "Inspect the Auto-Loop plan, live progress, budgets, test guard and acceptance results",
			toggle: "Open Auto-Loop cockpit",
			closePanel: "Close progress panel",
			closeModal: "Close completion details",
			close: "Close progress panel",
			turn: "Turn",
			steps: "Requests",
			calls: "Top-level calls",
			failures: "Failed tools",
			toolUsage: "Tool activity",
			usageScope: "Count scope",
			thisTurn: "This turn",
			wholeSession: "Session",
			usageTimes: "calls",
			toolKinds: "tools",
			usageByTool: "Breakdown by tool",
			usageEmpty: "No recorded calls in this scope",
			usageUnavailable: "Tool usage unavailable; check the Host plugin version",
			usageHint: "Counts recorded attempts, including failures and nested dispatches. Child sessions keep separate counters.",
			input: "Input",
			model: "Model",
			tools: "Tools",
			feedback: "Results",
			decision: "Decision",
			inputHint: "User input and context",
			modelHint: "Request primary model",
			toolsHint: "Run tool batch",
			feedbackHint: "Feed observations back",
			decisionHint: "Continue or finish",
			repeat: "Loop",
			idle: "Waiting for a task",
			done: "Completed",
			jobRunning: "Running",
			jobPaused: "Paused",
			jobAccepted: "Accepted",
			jobEnded: "Ended",
			awaitingPlanConfirm: "Plan awaiting confirmation",
			aborted: "Cancelled",
			blocked: "Blocked",
			error: "Failed",
			limited: "Output limit reached",
			interrupted: "Interrupted",
			waiting: "Waiting for your response",
			pending: "Running",
			success: "Succeeded",
			toolError: "Failed",
			noTools: "No tools run in this turn",
			stepNoTools: "No dispatched tools",
			timeline: "Step timeline",
			historySteps: "steps",
			step: "Step",
			empty: "Enable Auto-Loop and send a request to track plans, budgets, test guard and acceptance here.",
			unavailable: "Loop data unavailable; check that the host plugin is loaded",
			loading: "Loading execution history…",
			historyError: "Unable to load session history",
			omitted: "Earlier steps omitted",
			source: "Derived from durable session events",
			reason: "Status note",
			modelOnly: "Shows verified execution state and scores, never private model thoughts.",
			results: "Tool results recorded",
			interruptedTool: "Interrupted",
			requestedTools: "Requested tools",
			responseEnded: "Response ended",
			completion: "Completion score",
			notScored: "No score",
			noAssessment: "No assessment yet",
			planSource: "Task plan",
			planRevision: "Rev",
			planAwaiting: "Waiting for plan.md to be created and imported",
			planInvalid: "Plan issue",
			planScope: "Scope",
			planExceptions: "Exception rules",
			planRecoverable: "Recovery",
			planRevisionRule: "Revision",
			planBlocked: "Blocker",
			primaryReview: "Primary self-review",
			independentReview: "Independent review",
			subagentReviewer: "Subagent reviewer",
			routingPending: "Routing request",
			nonCodingDirect: "Non-code · direct answer",
			exceptionNotice: "Active exception",
			assessments: "Assessment history",
			assessmentCount: "runs",
			assessmentHint: "Each item is checked against real receipts and files before the overall requirement is judged.",
			initialReview: "Initial",
			repairReview: "Repair",
			reviewPassed: "Passed",
			reviewRepair: "Needs repair",
			reviewBlocked: "Repair limit reached",
			reviewError: "Assessment failed",
			reviewBorderline: "Borderline (arbitration eligible)",
			threshold: "Threshold",
			repairs: "Repairs",
			coverage: "Scope coverage",
			constraints: "Constraints",
			evidence: "Evidence",
			confidence: "Confidence",
			assessmentTime: "Time",
			omittedReviews: "Earlier assessments omitted",
			loopLabel: "Auto-Loop",
			idleTitle: "Ready",
			seconds: "s",
			strictlyAbove: "Above",
			atLeast: "At least",
			continuous: "Until approved",
			overallCompletion: "Overall score",
			awaitingOverall: "Awaiting overall review",
			reviewProgress: "Item scores updated",
			taskReview: "Item assessment",
			taskSummary: "Task checklist",
			verifiedItems: "approved",
			currentFocus: "Current focus",
			completedGroup: "Approved items",
			deliveredNote: "Delivered",
			citedReceipts: "Receipts",
			previousScoreTag: "Previous score",
			modelCompleted: "Model marked complete",
			modelStatus: "Model status",
			declaredComplete: "Marked complete",
			working: "In progress",
			unstarted: "Not started",
			unfinished: "Unfinished",
			awaitingApproval: "Awaiting review",
			reusedAssessment: "Deliverables and cited receipts unchanged; previous approval retained.",
			completionNoticeTitle: "All requirements accepted",
			completionPurpose: "Every planned item and the overall requirement passed verification.",
			viewDetails: "Details",
			decision_deterministic: "Host checks",
			decision_model: "Reviewer decision",
			decision_self: "Primary-model self-check",
			advisoryHeading: "Laya advisory",
			exportReport: "Export report",
			continueTask: "Continue",
			confirmAndContinue: "Confirm plan & continue",
			pauseTask: "Pause",
			extendBudget: "Extend budget",
			ackUncertain: "Confirm uncertain actions verified",
			uncertainNotice: "An earlier tool call ended without a confirmed result; verify artifacts before continuing.",
			changedNotice: "Accepted files changed and require targeted revalidation",
			budgetSection: "Task budgets",
			budgetTime: "Active time",
			budgetTools: "Tool calls",
			budgetTokens: "Model tokens",
			budgetReviews: "Assessments",
			budgetCost: "Est. cost",
			budgetWarn80: "80%+ used",
			extendModalHint: "Added amounts apply immediately to this task without changing global defaults.",
			extendTools: "Additional tool calls",
			extendMinutes: "Additional minutes",
			extendTokens: "Additional model tokens",
			extendCost: "Additional cost budget",
			extendAssessments: "Additional assessments",
			extendSave: "Add budget",
			extendCancel: "Cancel",
			reportHeading: "Auto-Loop Acceptance Report",
			reportJobId: "Task ID",
			reportStatus: "Status",
			reportRoute: "Route & Reviewer",
			reportElapsed: "Active time",
			reportTools: "Tool calls",
			reportTokens: "Model tokens",
			reportCost: "Est. cost",
			reportTestGuard: "Test guard",
			reportAssessments: "Assessments",
			reportAccepted: "Accepted items",
			reportNone: "None yet",
			reportChanges: "Changed deliverables awaiting revalidation",
			reportPaths: "paths",
			assessing: "Reviewing",
			assessmentStageHint: "Judge items and overall delivery",
			gap_missing: "A requested deliverable or scope item is missing.",
			gap_partial: "Requested behavior is incomplete.",
			gap_evidence: "Completion is not sufficiently supported by evidence.",
			gap_constraints: "A requirement or constraint is not met.",
			gap_defect: "The evidence shows a defect or failed operation.",
			gap_none: "Below the threshold; inspect this requirement and its evidence.",
			stickyTitle: "Execution sticky note",
			stickyAdd: "Pin sticky note",
			stickyEdit: "Edit",
			stickyClear: "Clear",
			stickySave: "Save",
			stickyCancel: "Cancel",
			stickySourceModel: "AI",
			stickySourceUser: "Pinned",
			stickyRemaining: "left",
			stickyCurrent: "Current",
			stickyNext: "Next",
			stickyBlocked: "Blocked",
			stickyCurrentPlaceholder: "What is being executed right now…",
			stickyNextPlaceholder: "Immediate next step…",
			stickyBlockedPlaceholder: "Optional blocker or missing info…",
			stickyHint: "Short-lived execution cursor; auto-clears on finish or timeout.",
			testGuardLabel: "Test guard",
			testGuardBlocked: "Blocked",
			testGuardReview: "Skip review",
			testGuardDeclared: "Declared test edit",
			testGuardAdded: "New tests",
			failedDimLabel: "Below floor"
		};
		/** Simplified Chinese copy for the Auto-Loop cockpit. */
		const zh$2 = {
			...criterionZh,
			...signalZh,
			signalReports: "验收信号",
			signalMinimum: "下限",
			title: "Auto-Loop",
			guideDesc: "查看 Auto-Loop 计划、实时进度、测试保护、预算消耗与验收结果",
			toggle: "查看 Auto-Loop 驾驶舱",
			closePanel: "关闭进度栏",
			closeModal: "关闭验收详情",
			close: "关闭进度栏",
			turn: "轮次",
			steps: "模型请求",
			calls: "顶层调用",
			failures: "失败工具",
			toolUsage: "工具调用统计",
			usageScope: "统计范围",
			thisTurn: "本轮",
			wholeSession: "全会话",
			usageTimes: "次",
			toolKinds: "种工具",
			usageByTool: "按工具查看明细",
			usageEmpty: "当前范围暂无调用记录",
			usageUnavailable: "暂无工具统计，请检查主机侧插件版本",
			usageHint: "按调用事件计次（含失败与嵌套调用）；子会话独立统计。",
			input: "接收",
			model: "模型",
			tools: "工具",
			feedback: "回传",
			decision: "决策",
			inputHint: "用户输入与上下文",
			modelHint: "请求主模型推理",
			toolsHint: "执行工具调用批次",
			feedbackHint: "回传结果驱动下一步",
			decisionHint: "继续执行或完成收尾",
			repeat: "循环",
			idle: "等待任务",
			done: "已完成",
			jobRunning: "运行中",
			jobPaused: "已暂停",
			jobAccepted: "已验收",
			jobEnded: "已结束",
			awaitingPlanConfirm: "计划待确认",
			aborted: "已取消",
			blocked: "受阻",
			error: "运行失败",
			limited: "输出已达上限",
			interrupted: "已中断",
			waiting: "等待你的回应",
			pending: "执行中",
			success: "成功",
			toolError: "失败",
			noTools: "本轮未执行工具",
			stepNoTools: "本步未执行工具",
			timeline: "步骤时间线",
			historySteps: "步",
			step: "步骤",
			empty: "开启 Auto-Loop 并发送需求后，这里会实时展示任务计划、测试保护、预算与逐项验收进度。",
			unavailable: "暂无循环数据，请检查主机侧插件是否已加载",
			loading: "正在加载执行记录…",
			historyError: "无法加载会话记录",
			omitted: "较早步骤已省略",
			source: "基于持久化的会话事件重放",
			reason: "状态说明",
			modelOnly: "仅展示经核实的执行状态与评分，不包含模型内部思维。",
			results: "工具结果已记录",
			interruptedTool: "已中断",
			requestedTools: "发起工具调用",
			responseEnded: "响应结束",
			completion: "完成度评分",
			notScored: "未评分",
			noAssessment: "尚无评估记录",
			planSource: "任务计划",
			planRevision: "版本",
			planAwaiting: "执行前需生成并导入 plan.md",
			planInvalid: "计划待修复",
			planScope: "范围",
			planExceptions: "异常规则",
			planRecoverable: "可恢复",
			planRevisionRule: "修订",
			planBlocked: "阻塞",
			primaryReview: "主模型自检",
			independentReview: "独立模型验收",
			subagentReviewer: "子智能体评审",
			routingPending: "正在判断任务类型",
			nonCodingDirect: "非代码 · 直接回答",
			exceptionNotice: "当前异常",
			assessments: "历史评估记录",
			assessmentCount: "次",
			assessmentHint: "逐项核对真实文件与回执后，再对照原始需求做整体验收。",
			initialReview: "首评",
			repairReview: "复评",
			reviewPassed: "已通过",
			reviewRepair: "需修复",
			reviewBlocked: "达修复上限",
			reviewError: "评估失败",
			reviewBorderline: "边界待仲裁",
			threshold: "通过阈值",
			repairs: "修复轮数",
			coverage: "需求覆盖",
			constraints: "约束遵守",
			evidence: "执行证据",
			confidence: "置信度",
			assessmentTime: "耗时",
			omittedReviews: "较早评估已省略",
			loopLabel: "Auto-Loop",
			idleTitle: "就绪",
			seconds: "秒",
			strictlyAbove: "高于",
			atLeast: "不低于",
			continuous: "直到通过",
			overallCompletion: "整体评分",
			awaitingOverall: "待整体验收",
			reviewProgress: "逐项评分已更新",
			taskReview: "单项验收",
			taskSummary: "任务清单",
			verifiedItems: "项已通过",
			currentFocus: "当前推进",
			completedGroup: "已通过任务",
			deliveredNote: "提交说明",
			citedReceipts: "引用回执",
			previousScoreTag: "上次评分",
			modelCompleted: "模型标记完成",
			modelStatus: "模型状态",
			declaredComplete: "已提交",
			working: "进行中",
			unstarted: "未开始",
			unfinished: "未完成",
			awaitingApproval: "待验收",
			reusedAssessment: "交付物与引用回执未变，沿用前次通过记录。",
			completionNoticeTitle: "全部需求已通过验收",
			completionPurpose: "所有计划任务项及整体交付均已通过核验。",
			viewDetails: "查看明细",
			decision_deterministic: "宿主执行的检查",
			decision_model: "评审模型判定",
			decision_self: "主模型自检",
			advisoryHeading: "Laya 复核意见",
			exportReport: "导出报告",
			continueTask: "继续执行",
			confirmAndContinue: "确认计划并继续",
			pauseTask: "暂停",
			extendBudget: "追加预算",
			ackUncertain: "我已核查不确定动作",
			uncertainNotice: "上次工具调用缺少确定结果，继续前请先核查产物。",
			changedNotice: "已验收文件发生变化，需提交定向复验",
			budgetSection: "任务预算与计时",
			budgetTime: "活跃时长",
			budgetTools: "工具调用",
			budgetTokens: "模型 Token",
			budgetReviews: "评估次数",
			budgetCost: "预估费用",
			budgetWarn80: "已达 80%",
			extendModalHint: "追加额度立即作用于当前长任务，不会更改全局默认预算。",
			extendTools: "追加工具调用次数",
			extendMinutes: "追加运行时长（分钟）",
			extendTokens: "追加模型 Token",
			extendCost: "追加费用预算",
			extendAssessments: "追加评分次数",
			extendSave: "确认追加",
			extendCancel: "取消",
			reportHeading: "Auto-Loop 验收报告",
			reportJobId: "任务编号",
			reportStatus: "当前状态",
			reportRoute: "分流与验收模型",
			reportElapsed: "活跃耗时",
			reportTools: "工具调用",
			reportTokens: "模型 Token",
			reportCost: "预估费用",
			reportTestGuard: "测试保护",
			reportAssessments: "评估次数",
			reportAccepted: "已验收通过项",
			reportNone: "暂无已通过项",
			reportChanges: "待定向复验的交付物变更",
			reportPaths: "涉及路径",
			assessing: "验收中",
			assessmentStageHint: "逐项核验并评估整体交付",
			gap_missing: "缺少要求的交付内容或需求项。",
			gap_partial: "要求的功能仍有未完成部分。",
			gap_evidence: "现有证据不足以支持完成声明。",
			gap_constraints: "未满足任务要求或用户约束。",
			gap_defect: "证据中存在缺陷或失败操作。",
			gap_none: "评分未达阈值，请对照要求与证据排查缺口。",
			stickyTitle: "本轮即时贴",
			stickyAdd: "贴一张本轮即时贴",
			stickyEdit: "编辑",
			stickyClear: "清除",
			stickySave: "保存",
			stickyCancel: "取消",
			stickySourceModel: "AI 游标",
			stickySourceUser: "手动置顶",
			stickyRemaining: "剩余",
			stickyCurrent: "当前",
			stickyNext: "下一步",
			stickyBlocked: "阻塞",
			stickyCurrentPlaceholder: "当前正在推进的具体子步骤…",
			stickyNextPlaceholder: "完成后紧接着执行的下一步…",
			stickyBlockedPlaceholder: "可选：当前阻塞点或缺失条件…",
			stickyHint: "短期执行游标，压缩后自动重锚，任务完成或超时自动清理。",
			testGuardLabel: "测试保护",
			testGuardBlocked: "已拦截",
			testGuardReview: "跳过复核",
			testGuardDeclared: "已声明改测",
			testGuardAdded: "新增测试",
			failedDimLabel: "维度未达标"
		};
		//#endregion
		//#region src/panel/client/index.ts
		const TAB_ID = "@deepseek-ai/dsh-client-ui-loop-flow";
		const TAB_KIND = "claude-loop-flow";
		/**
		* Register the Long-Task cockpit tab through the desktop's native right-sidebar extension point.
		* @param ctx - Client context with the native sidebar services.
		* @param options - Optional host operator callback for in-panel actions.
		*/
		function apply$1(ctx, options) {
			ctx.effect(() => ctx.locale.register("loopFlow", {
				en: en$2,
				zh: zh$2
			}), "ui-loop-flow: dictionaries");
			const t = ctx.locale.bind("loopFlow");
			ctx.effect(() => ctx.sidebarRightTabs.register({
				id: TAB_ID,
				kind: TAB_KIND,
				priority: "extension",
				title: () => t("title"),
				guide: [{
					id: TAB_KIND,
					order: 10,
					title: () => t("title"),
					description: () => t("guideDesc")
				}]
			}), "ui-loop-flow: native tab type");
			ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
				name: "sidebar.right.pane.tab",
				key: TAB_ID,
				locale: "loopFlow",
				inject: () => ({ act: options?.act })
			}, LoopPanel));
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/core.js
		var _a$1;
		function $constructor(name, initializer, params) {
			function init(inst, def) {
				if (!inst._zod) Object.defineProperty(inst, "_zod", {
					value: {
						def,
						constr: _,
						traits: /* @__PURE__ */ new Set()
					},
					enumerable: false
				});
				if (inst._zod.traits.has(name)) return;
				inst._zod.traits.add(name);
				initializer(inst, def);
				const proto = _.prototype;
				const keys = Object.keys(proto);
				for (let i = 0; i < keys.length; i++) {
					const k = keys[i];
					if (!(k in inst)) inst[k] = proto[k].bind(inst);
				}
			}
			const Parent = params?.Parent ?? Object;
			class Definition extends Parent {}
			Object.defineProperty(Definition, "name", { value: name });
			function _(def) {
				var _a;
				const inst = params?.Parent ? new Definition() : this;
				init(inst, def);
				(_a = inst._zod).deferred ?? (_a.deferred = []);
				for (const fn of inst._zod.deferred) fn();
				return inst;
			}
			Object.defineProperty(_, "init", { value: init });
			Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
				if (params?.Parent && inst instanceof params.Parent) return true;
				return inst?._zod?.traits?.has(name);
			} });
			Object.defineProperty(_, "name", { value: name });
			return _;
		}
		var $ZodAsyncError = class extends Error {
			constructor() {
				super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
			}
		};
		var $ZodEncodeError = class extends Error {
			constructor(name) {
				super(`Encountered unidirectional transform during encode: ${name}`);
				this.name = "ZodEncodeError";
			}
		};
		(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
		const globalConfig = globalThis.__zod_globalConfig;
		function config(newConfig) {
			if (newConfig) Object.assign(globalConfig, newConfig);
			return globalConfig;
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/util.js
		function getEnumValues(entries) {
			const numericValues = Object.values(entries).filter((v) => typeof v === "number");
			return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
		}
		function jsonStringifyReplacer(_, value) {
			if (typeof value === "bigint") return value.toString();
			return value;
		}
		function cached(getter) {
			return { get value() {
				{
					const value = getter();
					Object.defineProperty(this, "value", { value });
					return value;
				}
				throw new Error("cached value already set");
			} };
		}
		function nullish(input) {
			return input === null || input === void 0;
		}
		function cleanRegex(source) {
			const start = source.startsWith("^") ? 1 : 0;
			const end = source.endsWith("$") ? source.length - 1 : source.length;
			return source.slice(start, end);
		}
		function floatSafeRemainder(val, step) {
			const ratio = val / step;
			const roundedRatio = Math.round(ratio);
			const tolerance = Number.EPSILON * Math.max(Math.abs(ratio), 1);
			if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
			return ratio - roundedRatio;
		}
		const EVALUATING = /* @__PURE__*/ Symbol("evaluating");
		function defineLazy(object, key, getter) {
			let value = void 0;
			Object.defineProperty(object, key, {
				get() {
					if (value === EVALUATING) return;
					if (value === void 0) {
						value = EVALUATING;
						value = getter();
					}
					return value;
				},
				set(v) {
					Object.defineProperty(object, key, { value: v });
				},
				configurable: true
			});
		}
		function assignProp(target, prop, value) {
			Object.defineProperty(target, prop, {
				value,
				writable: true,
				enumerable: true,
				configurable: true
			});
		}
		function mergeDefs(...defs) {
			const mergedDescriptors = {};
			for (const def of defs) Object.assign(mergedDescriptors, Object.getOwnPropertyDescriptors(def));
			return Object.defineProperties({}, mergedDescriptors);
		}
		function esc(str) {
			return JSON.stringify(str);
		}
		function slugify(input) {
			return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
		}
		const captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
		function isObject(data) {
			return typeof data === "object" && data !== null && !Array.isArray(data);
		}
		const allowsEval = /* @__PURE__*/ cached(() => {
			if (globalConfig.jitless) return false;
			if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
			try {
				new Function("");
				return true;
			} catch (_) {
				return false;
			}
		});
		function isPlainObject(o) {
			if (isObject(o) === false) return false;
			const ctor = o.constructor;
			if (ctor === void 0) return true;
			if (typeof ctor !== "function") return true;
			const prot = ctor.prototype;
			if (isObject(prot) === false) return false;
			if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
			return true;
		}
		function shallowClone(o) {
			if (isPlainObject(o)) return { ...o };
			if (Array.isArray(o)) return [...o];
			if (o instanceof Map) return new Map(o);
			if (o instanceof Set) return new Set(o);
			return o;
		}
		const propertyKeyTypes = /* @__PURE__*/ new Set([
			"string",
			"number",
			"symbol"
		]);
		function escapeRegex(str) {
			return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		}
		function clone(inst, def, params) {
			const cl = new inst._zod.constr(def ?? inst._zod.def);
			if (!def || params?.parent) cl._zod.parent = inst;
			return cl;
		}
		function normalizeParams(_params) {
			const params = _params;
			if (!params) return {};
			if (typeof params === "string") return { error: () => params };
			if (params?.message !== void 0) {
				if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
				params.error = params.message;
			}
			delete params.message;
			if (typeof params.error === "string") return {
				...params,
				error: () => params.error
			};
			return params;
		}
		function optionalKeys(shape) {
			return Object.keys(shape).filter((k) => {
				return shape[k]._zod.optin === "optional" && shape[k]._zod.optout === "optional";
			});
		}
		const NUMBER_FORMAT_RANGES = {
			safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
			int32: [-2147483648, 2147483647],
			uint32: [0, 4294967295],
			float32: [-34028234663852886e22, 34028234663852886e22],
			float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
		};
		function pick(schema, mask) {
			const currDef = schema._zod.def;
			const checks = currDef.checks;
			if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
			return clone(schema, mergeDefs(schema._zod.def, {
				get shape() {
					const newShape = {};
					for (const key in mask) {
						if (!(key in currDef.shape)) throw new Error(`Unrecognized key: "${key}"`);
						if (!mask[key]) continue;
						newShape[key] = currDef.shape[key];
					}
					assignProp(this, "shape", newShape);
					return newShape;
				},
				checks: []
			}));
		}
		function omit(schema, mask) {
			const currDef = schema._zod.def;
			const checks = currDef.checks;
			if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
			return clone(schema, mergeDefs(schema._zod.def, {
				get shape() {
					const newShape = { ...schema._zod.def.shape };
					for (const key in mask) {
						if (!(key in currDef.shape)) throw new Error(`Unrecognized key: "${key}"`);
						if (!mask[key]) continue;
						delete newShape[key];
					}
					assignProp(this, "shape", newShape);
					return newShape;
				},
				checks: []
			}));
		}
		function extend(schema, shape) {
			if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
			const checks = schema._zod.def.checks;
			if (checks && checks.length > 0) {
				const existingShape = schema._zod.def.shape;
				for (const key in shape) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
			}
			return clone(schema, mergeDefs(schema._zod.def, { get shape() {
				const _shape = {
					...schema._zod.def.shape,
					...shape
				};
				assignProp(this, "shape", _shape);
				return _shape;
			} }));
		}
		function safeExtend(schema, shape) {
			if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
			return clone(schema, mergeDefs(schema._zod.def, { get shape() {
				const _shape = {
					...schema._zod.def.shape,
					...shape
				};
				assignProp(this, "shape", _shape);
				return _shape;
			} }));
		}
		function merge(a, b) {
			if (a._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
			return clone(a, mergeDefs(a._zod.def, {
				get shape() {
					const _shape = {
						...a._zod.def.shape,
						...b._zod.def.shape
					};
					assignProp(this, "shape", _shape);
					return _shape;
				},
				get catchall() {
					return b._zod.def.catchall;
				},
				checks: b._zod.def.checks ?? []
			}));
		}
		function partial(Class, schema, mask) {
			const checks = schema._zod.def.checks;
			if (checks && checks.length > 0) throw new Error(".partial() cannot be used on object schemas containing refinements");
			return clone(schema, mergeDefs(schema._zod.def, {
				get shape() {
					const oldShape = schema._zod.def.shape;
					const shape = { ...oldShape };
					if (mask) for (const key in mask) {
						if (!(key in oldShape)) throw new Error(`Unrecognized key: "${key}"`);
						if (!mask[key]) continue;
						shape[key] = Class ? new Class({
							type: "optional",
							innerType: oldShape[key]
						}) : oldShape[key];
					}
					else for (const key in oldShape) shape[key] = Class ? new Class({
						type: "optional",
						innerType: oldShape[key]
					}) : oldShape[key];
					assignProp(this, "shape", shape);
					return shape;
				},
				checks: []
			}));
		}
		function required(Class, schema, mask) {
			return clone(schema, mergeDefs(schema._zod.def, { get shape() {
				const oldShape = schema._zod.def.shape;
				const shape = { ...oldShape };
				if (mask) for (const key in mask) {
					if (!(key in shape)) throw new Error(`Unrecognized key: "${key}"`);
					if (!mask[key]) continue;
					shape[key] = new Class({
						type: "nonoptional",
						innerType: oldShape[key]
					});
				}
				else for (const key in oldShape) shape[key] = new Class({
					type: "nonoptional",
					innerType: oldShape[key]
				});
				assignProp(this, "shape", shape);
				return shape;
			} }));
		}
		function aborted(x, startIndex = 0) {
			if (x.aborted === true) return true;
			for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
			return false;
		}
		function explicitlyAborted(x, startIndex = 0) {
			if (x.aborted === true) return true;
			for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
			return false;
		}
		function prefixIssues(path, issues) {
			return issues.map((iss) => {
				var _a;
				(_a = iss).path ?? (_a.path = []);
				iss.path.unshift(path);
				return iss;
			});
		}
		function unwrapMessage(message) {
			return typeof message === "string" ? message : message?.message;
		}
		function finalizeIssue(iss, ctx, config) {
			const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
			const { inst: _inst, continue: _continue, input: _input, ...rest } = iss;
			rest.path ?? (rest.path = []);
			rest.message = message;
			if (ctx?.reportInput) rest.input = _input;
			return rest;
		}
		function getLengthableOrigin(input) {
			if (Array.isArray(input)) return "array";
			if (typeof input === "string") return "string";
			return "unknown";
		}
		function issue(...args) {
			const [iss, input, inst] = args;
			if (typeof iss === "string") return {
				message: iss,
				code: "custom",
				input,
				inst
			};
			return { ...iss };
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/errors.js
		const initializer$1 = (inst, def) => {
			inst.name = "$ZodError";
			Object.defineProperty(inst, "_zod", {
				value: inst._zod,
				enumerable: false
			});
			Object.defineProperty(inst, "issues", {
				value: def,
				enumerable: false
			});
			inst.message = JSON.stringify(def, jsonStringifyReplacer, 2);
			Object.defineProperty(inst, "toString", {
				value: () => inst.message,
				enumerable: false
			});
		};
		const $ZodError = $constructor("$ZodError", initializer$1);
		const $ZodRealError = $constructor("$ZodError", initializer$1, { Parent: Error });
		function flattenError(error, mapper = (issue) => issue.message) {
			const fieldErrors = {};
			const formErrors = [];
			for (const sub of error.issues) if (sub.path.length > 0) {
				fieldErrors[sub.path[0]] = fieldErrors[sub.path[0]] || [];
				fieldErrors[sub.path[0]].push(mapper(sub));
			} else formErrors.push(mapper(sub));
			return {
				formErrors,
				fieldErrors
			};
		}
		function formatError(error, mapper = (issue) => issue.message) {
			const fieldErrors = { _errors: [] };
			const processError = (error, path = []) => {
				for (const issue of error.issues) if (issue.code === "invalid_union" && issue.errors.length) issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
				else if (issue.code === "invalid_key") processError({ issues: issue.issues }, [...path, ...issue.path]);
				else if (issue.code === "invalid_element") processError({ issues: issue.issues }, [...path, ...issue.path]);
				else {
					const fullpath = [...path, ...issue.path];
					if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue));
					else {
						let curr = fieldErrors;
						let i = 0;
						while (i < fullpath.length) {
							const el = fullpath[i];
							if (!(i === fullpath.length - 1)) curr[el] = curr[el] || { _errors: [] };
							else {
								curr[el] = curr[el] || { _errors: [] };
								curr[el]._errors.push(mapper(issue));
							}
							curr = curr[el];
							i++;
						}
					}
				}
			};
			processError(error);
			return fieldErrors;
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/parse.js
		const _parse = (_Err) => (schema, value, _ctx, _params) => {
			const ctx = _ctx ? {
				..._ctx,
				async: false
			} : { async: false };
			const result = schema._zod.run({
				value,
				issues: []
			}, ctx);
			if (result instanceof Promise) throw new $ZodAsyncError();
			if (result.issues.length) {
				const e = new ((_params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
				captureStackTrace(e, _params?.callee);
				throw e;
			}
			return result.value;
		};
		const _parseAsync = (_Err) => async (schema, value, _ctx, params) => {
			const ctx = _ctx ? {
				..._ctx,
				async: true
			} : { async: true };
			let result = schema._zod.run({
				value,
				issues: []
			}, ctx);
			if (result instanceof Promise) result = await result;
			if (result.issues.length) {
				const e = new ((params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
				captureStackTrace(e, params?.callee);
				throw e;
			}
			return result.value;
		};
		const _safeParse = (_Err) => (schema, value, _ctx) => {
			const ctx = _ctx ? {
				..._ctx,
				async: false
			} : { async: false };
			const result = schema._zod.run({
				value,
				issues: []
			}, ctx);
			if (result instanceof Promise) throw new $ZodAsyncError();
			return result.issues.length ? {
				success: false,
				error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
			} : {
				success: true,
				data: result.value
			};
		};
		const safeParse$1 = /* @__PURE__*/ _safeParse($ZodRealError);
		const _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
			const ctx = _ctx ? {
				..._ctx,
				async: true
			} : { async: true };
			let result = schema._zod.run({
				value,
				issues: []
			}, ctx);
			if (result instanceof Promise) result = await result;
			return result.issues.length ? {
				success: false,
				error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
			} : {
				success: true,
				data: result.value
			};
		};
		const safeParseAsync$1 = /* @__PURE__*/ _safeParseAsync($ZodRealError);
		const _encode = (_Err) => (schema, value, _ctx) => {
			const ctx = _ctx ? {
				..._ctx,
				direction: "backward"
			} : { direction: "backward" };
			return _parse(_Err)(schema, value, ctx);
		};
		const _decode = (_Err) => (schema, value, _ctx) => {
			return _parse(_Err)(schema, value, _ctx);
		};
		const _encodeAsync = (_Err) => async (schema, value, _ctx) => {
			const ctx = _ctx ? {
				..._ctx,
				direction: "backward"
			} : { direction: "backward" };
			return _parseAsync(_Err)(schema, value, ctx);
		};
		const _decodeAsync = (_Err) => async (schema, value, _ctx) => {
			return _parseAsync(_Err)(schema, value, _ctx);
		};
		const _safeEncode = (_Err) => (schema, value, _ctx) => {
			const ctx = _ctx ? {
				..._ctx,
				direction: "backward"
			} : { direction: "backward" };
			return _safeParse(_Err)(schema, value, ctx);
		};
		const _safeDecode = (_Err) => (schema, value, _ctx) => {
			return _safeParse(_Err)(schema, value, _ctx);
		};
		const _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
			const ctx = _ctx ? {
				..._ctx,
				direction: "backward"
			} : { direction: "backward" };
			return _safeParseAsync(_Err)(schema, value, ctx);
		};
		const _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
			return _safeParseAsync(_Err)(schema, value, _ctx);
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/regexes.js
		/**
		* @deprecated CUID v1 is deprecated by its authors due to information leakage
		* (timestamps embedded in the id). Use {@link cuid2} instead.
		* See https://github.com/paralleldrive/cuid.
		*/
		const cuid = /^[cC][0-9a-z]{6,}$/;
		const cuid2 = /^[0-9a-z]+$/;
		const ulid = /^[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{26}$/;
		const xid = /^[0-9a-vA-V]{20}$/;
		const ksuid = /^[A-Za-z0-9]{27}$/;
		const nanoid = /^[a-zA-Z0-9_-]{21}$/;
		/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
		const duration$1 = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
		/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
		const guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
		/** Returns a regex for validating an RFC 9562/4122 UUID.
		*
		* @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
		const uuid$1 = (version) => {
			if (!version) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
			return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
		};
		/** Practical email validation */
		const email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
		const _emoji$1 = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
		function emoji() {
			return new RegExp(_emoji$1, "u");
		}
		const ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
		const ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
		const cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
		const cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::|([0-9a-fA-F]{1,4})?::([0-9a-fA-F]{1,4}:?){0,6})\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
		const base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
		const base64url = /^[A-Za-z0-9_-]*$/;
		const httpProtocol = /^https?$/;
		const e164 = /^\+[1-9]\d{6,14}$/;
		const dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
		const date$1 = /*@__PURE__*/ new RegExp(`^${dateSource}$`);
		function timeSource(args) {
			const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
			return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
		}
		function time$1(args) {
			return new RegExp(`^${timeSource(args)}$`);
		}
		function datetime$1(args) {
			const time = timeSource({ precision: args.precision });
			const opts = ["Z"];
			if (args.local) opts.push("");
			if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
			const timeRegex = `${time}(?:${opts.join("|")})`;
			return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
		}
		const string$1 = (params) => {
			const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
			return new RegExp(`^${regex}$`);
		};
		const integer = /^-?\d+$/;
		const number$1 = /^-?\d+(?:\.\d+)?$/;
		const boolean$1 = /^(?:true|false)$/i;
		const lowercase = /^[^A-Z]*$/;
		const uppercase = /^[^a-z]*$/;
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/checks.js
		const $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
			var _a;
			inst._zod ?? (inst._zod = {});
			inst._zod.def = def;
			(_a = inst._zod).onattach ?? (_a.onattach = []);
		});
		const numericOriginMap = {
			number: "number",
			bigint: "bigint",
			object: "date"
		};
		const $ZodCheckLessThan = /*@__PURE__*/ $constructor("$ZodCheckLessThan", (inst, def) => {
			$ZodCheck.init(inst, def);
			const origin = numericOriginMap[typeof def.value];
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				const curr = (def.inclusive ? bag.maximum : bag.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
				if (def.value < curr) if (def.inclusive) bag.maximum = def.value;
				else bag.exclusiveMaximum = def.value;
			});
			inst._zod.check = (payload) => {
				if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
				payload.issues.push({
					origin,
					code: "too_big",
					maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
					input: payload.value,
					inclusive: def.inclusive,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
			$ZodCheck.init(inst, def);
			const origin = numericOriginMap[typeof def.value];
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				const curr = (def.inclusive ? bag.minimum : bag.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
				if (def.value > curr) if (def.inclusive) bag.minimum = def.value;
				else bag.exclusiveMinimum = def.value;
			});
			inst._zod.check = (payload) => {
				if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
				payload.issues.push({
					origin,
					code: "too_small",
					minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
					input: payload.value,
					inclusive: def.inclusive,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckMultipleOf = /*@__PURE__*/ $constructor("$ZodCheckMultipleOf", (inst, def) => {
			$ZodCheck.init(inst, def);
			inst._zod.onattach.push((inst) => {
				var _a;
				(_a = inst._zod.bag).multipleOf ?? (_a.multipleOf = def.value);
			});
			inst._zod.check = (payload) => {
				if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
				if (typeof payload.value === "bigint" ? payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0) return;
				payload.issues.push({
					origin: typeof payload.value,
					code: "not_multiple_of",
					divisor: def.value,
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
			$ZodCheck.init(inst, def);
			def.format = def.format || "float64";
			const isInt = def.format?.includes("int");
			const origin = isInt ? "int" : "number";
			const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				bag.format = def.format;
				bag.minimum = minimum;
				bag.maximum = maximum;
				if (isInt) bag.pattern = integer;
			});
			inst._zod.check = (payload) => {
				const input = payload.value;
				if (isInt) {
					if (!Number.isInteger(input)) {
						payload.issues.push({
							expected: origin,
							format: def.format,
							code: "invalid_type",
							continue: false,
							input,
							inst
						});
						return;
					}
					if (!Number.isSafeInteger(input)) {
						if (input > 0) payload.issues.push({
							input,
							code: "too_big",
							maximum: Number.MAX_SAFE_INTEGER,
							note: "Integers must be within the safe integer range.",
							inst,
							origin,
							inclusive: true,
							continue: !def.abort
						});
						else payload.issues.push({
							input,
							code: "too_small",
							minimum: Number.MIN_SAFE_INTEGER,
							note: "Integers must be within the safe integer range.",
							inst,
							origin,
							inclusive: true,
							continue: !def.abort
						});
						return;
					}
				}
				if (input < minimum) payload.issues.push({
					origin: "number",
					input,
					code: "too_small",
					minimum,
					inclusive: true,
					inst,
					continue: !def.abort
				});
				if (input > maximum) payload.issues.push({
					origin: "number",
					input,
					code: "too_big",
					maximum,
					inclusive: true,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckMaxLength = /*@__PURE__*/ $constructor("$ZodCheckMaxLength", (inst, def) => {
			var _a;
			$ZodCheck.init(inst, def);
			(_a = inst._zod.def).when ?? (_a.when = (payload) => {
				const val = payload.value;
				return !nullish(val) && val.length !== void 0;
			});
			inst._zod.onattach.push((inst) => {
				const curr = inst._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
				if (def.maximum < curr) inst._zod.bag.maximum = def.maximum;
			});
			inst._zod.check = (payload) => {
				const input = payload.value;
				if (input.length <= def.maximum) return;
				const origin = getLengthableOrigin(input);
				payload.issues.push({
					origin,
					code: "too_big",
					maximum: def.maximum,
					inclusive: true,
					input,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckMinLength = /*@__PURE__*/ $constructor("$ZodCheckMinLength", (inst, def) => {
			var _a;
			$ZodCheck.init(inst, def);
			(_a = inst._zod.def).when ?? (_a.when = (payload) => {
				const val = payload.value;
				return !nullish(val) && val.length !== void 0;
			});
			inst._zod.onattach.push((inst) => {
				const curr = inst._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
				if (def.minimum > curr) inst._zod.bag.minimum = def.minimum;
			});
			inst._zod.check = (payload) => {
				const input = payload.value;
				if (input.length >= def.minimum) return;
				const origin = getLengthableOrigin(input);
				payload.issues.push({
					origin,
					code: "too_small",
					minimum: def.minimum,
					inclusive: true,
					input,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckLengthEquals = /*@__PURE__*/ $constructor("$ZodCheckLengthEquals", (inst, def) => {
			var _a;
			$ZodCheck.init(inst, def);
			(_a = inst._zod.def).when ?? (_a.when = (payload) => {
				const val = payload.value;
				return !nullish(val) && val.length !== void 0;
			});
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				bag.minimum = def.length;
				bag.maximum = def.length;
				bag.length = def.length;
			});
			inst._zod.check = (payload) => {
				const input = payload.value;
				const length = input.length;
				if (length === def.length) return;
				const origin = getLengthableOrigin(input);
				const tooBig = length > def.length;
				payload.issues.push({
					origin,
					...tooBig ? {
						code: "too_big",
						maximum: def.length
					} : {
						code: "too_small",
						minimum: def.length
					},
					inclusive: true,
					exact: true,
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckStringFormat = /*@__PURE__*/ $constructor("$ZodCheckStringFormat", (inst, def) => {
			var _a, _b;
			$ZodCheck.init(inst, def);
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				bag.format = def.format;
				if (def.pattern) {
					bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
					bag.patterns.add(def.pattern);
				}
			});
			if (def.pattern) (_a = inst._zod).check ?? (_a.check = (payload) => {
				def.pattern.lastIndex = 0;
				if (def.pattern.test(payload.value)) return;
				payload.issues.push({
					origin: "string",
					code: "invalid_format",
					format: def.format,
					input: payload.value,
					...def.pattern ? { pattern: def.pattern.toString() } : {},
					inst,
					continue: !def.abort
				});
			});
			else (_b = inst._zod).check ?? (_b.check = () => {});
		});
		const $ZodCheckRegex = /*@__PURE__*/ $constructor("$ZodCheckRegex", (inst, def) => {
			$ZodCheckStringFormat.init(inst, def);
			inst._zod.check = (payload) => {
				def.pattern.lastIndex = 0;
				if (def.pattern.test(payload.value)) return;
				payload.issues.push({
					origin: "string",
					code: "invalid_format",
					format: "regex",
					input: payload.value,
					pattern: def.pattern.toString(),
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckLowerCase = /*@__PURE__*/ $constructor("$ZodCheckLowerCase", (inst, def) => {
			def.pattern ?? (def.pattern = lowercase);
			$ZodCheckStringFormat.init(inst, def);
		});
		const $ZodCheckUpperCase = /*@__PURE__*/ $constructor("$ZodCheckUpperCase", (inst, def) => {
			def.pattern ?? (def.pattern = uppercase);
			$ZodCheckStringFormat.init(inst, def);
		});
		const $ZodCheckIncludes = /*@__PURE__*/ $constructor("$ZodCheckIncludes", (inst, def) => {
			$ZodCheck.init(inst, def);
			const escapedRegex = escapeRegex(def.includes);
			const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position}}${escapedRegex}` : escapedRegex);
			def.pattern = pattern;
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
				bag.patterns.add(pattern);
			});
			inst._zod.check = (payload) => {
				if (payload.value.includes(def.includes, def.position)) return;
				payload.issues.push({
					origin: "string",
					code: "invalid_format",
					format: "includes",
					includes: def.includes,
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckStartsWith = /*@__PURE__*/ $constructor("$ZodCheckStartsWith", (inst, def) => {
			$ZodCheck.init(inst, def);
			const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
			def.pattern ?? (def.pattern = pattern);
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
				bag.patterns.add(pattern);
			});
			inst._zod.check = (payload) => {
				if (payload.value.startsWith(def.prefix)) return;
				payload.issues.push({
					origin: "string",
					code: "invalid_format",
					format: "starts_with",
					prefix: def.prefix,
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckEndsWith = /*@__PURE__*/ $constructor("$ZodCheckEndsWith", (inst, def) => {
			$ZodCheck.init(inst, def);
			const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
			def.pattern ?? (def.pattern = pattern);
			inst._zod.onattach.push((inst) => {
				const bag = inst._zod.bag;
				bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
				bag.patterns.add(pattern);
			});
			inst._zod.check = (payload) => {
				if (payload.value.endsWith(def.suffix)) return;
				payload.issues.push({
					origin: "string",
					code: "invalid_format",
					format: "ends_with",
					suffix: def.suffix,
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodCheckOverwrite = /*@__PURE__*/ $constructor("$ZodCheckOverwrite", (inst, def) => {
			$ZodCheck.init(inst, def);
			inst._zod.check = (payload) => {
				payload.value = def.tx(payload.value);
			};
		});
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/doc.js
		var Doc = class {
			constructor(args = []) {
				this.content = [];
				this.indent = 0;
				if (this) this.args = args;
			}
			indented(fn) {
				this.indent += 1;
				fn(this);
				this.indent -= 1;
			}
			write(arg) {
				if (typeof arg === "function") {
					arg(this, { execution: "sync" });
					arg(this, { execution: "async" });
					return;
				}
				const lines = arg.split("\n").filter((x) => x);
				const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
				const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
				for (const line of dedented) this.content.push(line);
			}
			compile() {
				const F = Function;
				const args = this?.args;
				const lines = [...(this?.content ?? [``]).map((x) => `  ${x}`)];
				return new F(...args, lines.join("\n"));
			}
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/versions.js
		const version = {
			major: 4,
			minor: 4,
			patch: 3
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/schemas.js
		const $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
			var _a;
			inst ?? (inst = {});
			inst._zod.def = def;
			inst._zod.bag = inst._zod.bag || {};
			inst._zod.version = version;
			const checks = [...inst._zod.def.checks ?? []];
			if (inst._zod.traits.has("$ZodCheck")) checks.unshift(inst);
			for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
			if (checks.length === 0) {
				(_a = inst._zod).deferred ?? (_a.deferred = []);
				inst._zod.deferred?.push(() => {
					inst._zod.run = inst._zod.parse;
				});
			} else {
				const runChecks = (payload, checks, ctx) => {
					let isAborted = aborted(payload);
					let asyncResult;
					for (const ch of checks) {
						if (ch._zod.def.when) {
							if (explicitlyAborted(payload)) continue;
							if (!ch._zod.def.when(payload)) continue;
						} else if (isAborted) continue;
						const currLen = payload.issues.length;
						const _ = ch._zod.check(payload);
						if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
						if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
							await _;
							if (payload.issues.length === currLen) return;
							if (!isAborted) isAborted = aborted(payload, currLen);
						});
						else {
							if (payload.issues.length === currLen) continue;
							if (!isAborted) isAborted = aborted(payload, currLen);
						}
					}
					if (asyncResult) return asyncResult.then(() => {
						return payload;
					});
					return payload;
				};
				const handleCanaryResult = (canary, payload, ctx) => {
					if (aborted(canary)) {
						canary.aborted = true;
						return canary;
					}
					const checkResult = runChecks(payload, checks, ctx);
					if (checkResult instanceof Promise) {
						if (ctx.async === false) throw new $ZodAsyncError();
						return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
					}
					return inst._zod.parse(checkResult, ctx);
				};
				inst._zod.run = (payload, ctx) => {
					if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
					if (ctx.direction === "backward") {
						const canary = inst._zod.parse({
							value: payload.value,
							issues: []
						}, {
							...ctx,
							skipChecks: true
						});
						if (canary instanceof Promise) return canary.then((canary) => {
							return handleCanaryResult(canary, payload, ctx);
						});
						return handleCanaryResult(canary, payload, ctx);
					}
					const result = inst._zod.parse(payload, ctx);
					if (result instanceof Promise) {
						if (ctx.async === false) throw new $ZodAsyncError();
						return result.then((result) => runChecks(result, checks, ctx));
					}
					return runChecks(result, checks, ctx);
				};
			}
			defineLazy(inst, "~standard", () => ({
				validate: (value) => {
					try {
						const r = safeParse$1(inst, value);
						return r.success ? { value: r.data } : { issues: r.error?.issues };
					} catch (_) {
						return safeParseAsync$1(inst, value).then((r) => r.success ? { value: r.data } : { issues: r.error?.issues });
					}
				},
				vendor: "zod",
				version: 1
			}));
		});
		const $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.pattern = [...inst?._zod.bag?.patterns ?? []].pop() ?? string$1(inst._zod.bag);
			inst._zod.parse = (payload, _) => {
				if (def.coerce) try {
					payload.value = String(payload.value);
				} catch (_) {}
				if (typeof payload.value === "string") return payload;
				payload.issues.push({
					expected: "string",
					code: "invalid_type",
					input: payload.value,
					inst
				});
				return payload;
			};
		});
		const $ZodStringFormat = /*@__PURE__*/ $constructor("$ZodStringFormat", (inst, def) => {
			$ZodCheckStringFormat.init(inst, def);
			$ZodString.init(inst, def);
		});
		const $ZodGUID = /*@__PURE__*/ $constructor("$ZodGUID", (inst, def) => {
			def.pattern ?? (def.pattern = guid);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodUUID = /*@__PURE__*/ $constructor("$ZodUUID", (inst, def) => {
			if (def.version) {
				const v = {
					v1: 1,
					v2: 2,
					v3: 3,
					v4: 4,
					v5: 5,
					v6: 6,
					v7: 7,
					v8: 8
				}[def.version];
				if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
				def.pattern ?? (def.pattern = uuid$1(v));
			} else def.pattern ?? (def.pattern = uuid$1());
			$ZodStringFormat.init(inst, def);
		});
		const $ZodEmail = /*@__PURE__*/ $constructor("$ZodEmail", (inst, def) => {
			def.pattern ?? (def.pattern = email);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodURL = /*@__PURE__*/ $constructor("$ZodURL", (inst, def) => {
			$ZodStringFormat.init(inst, def);
			inst._zod.check = (payload) => {
				try {
					const trimmed = payload.value.trim();
					if (!def.normalize && def.protocol?.source === httpProtocol.source) {
						if (!/^https?:\/\//i.test(trimmed)) {
							payload.issues.push({
								code: "invalid_format",
								format: "url",
								note: "Invalid URL format",
								input: payload.value,
								inst,
								continue: !def.abort
							});
							return;
						}
					}
					const url = new URL(trimmed);
					if (def.hostname) {
						def.hostname.lastIndex = 0;
						if (!def.hostname.test(url.hostname)) payload.issues.push({
							code: "invalid_format",
							format: "url",
							note: "Invalid hostname",
							pattern: def.hostname.source,
							input: payload.value,
							inst,
							continue: !def.abort
						});
					}
					if (def.protocol) {
						def.protocol.lastIndex = 0;
						if (!def.protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol)) payload.issues.push({
							code: "invalid_format",
							format: "url",
							note: "Invalid protocol",
							pattern: def.protocol.source,
							input: payload.value,
							inst,
							continue: !def.abort
						});
					}
					if (def.normalize) payload.value = url.href;
					else payload.value = trimmed;
					return;
				} catch (_) {
					payload.issues.push({
						code: "invalid_format",
						format: "url",
						input: payload.value,
						inst,
						continue: !def.abort
					});
				}
			};
		});
		const $ZodEmoji = /*@__PURE__*/ $constructor("$ZodEmoji", (inst, def) => {
			def.pattern ?? (def.pattern = emoji());
			$ZodStringFormat.init(inst, def);
		});
		const $ZodNanoID = /*@__PURE__*/ $constructor("$ZodNanoID", (inst, def) => {
			def.pattern ?? (def.pattern = nanoid);
			$ZodStringFormat.init(inst, def);
		});
		/**
		* @deprecated CUID v1 is deprecated by its authors due to information leakage
		* (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
		* See https://github.com/paralleldrive/cuid.
		*/
		const $ZodCUID = /*@__PURE__*/ $constructor("$ZodCUID", (inst, def) => {
			def.pattern ?? (def.pattern = cuid);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodCUID2 = /*@__PURE__*/ $constructor("$ZodCUID2", (inst, def) => {
			def.pattern ?? (def.pattern = cuid2);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodULID = /*@__PURE__*/ $constructor("$ZodULID", (inst, def) => {
			def.pattern ?? (def.pattern = ulid);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodXID = /*@__PURE__*/ $constructor("$ZodXID", (inst, def) => {
			def.pattern ?? (def.pattern = xid);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodKSUID = /*@__PURE__*/ $constructor("$ZodKSUID", (inst, def) => {
			def.pattern ?? (def.pattern = ksuid);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodISODateTime = /*@__PURE__*/ $constructor("$ZodISODateTime", (inst, def) => {
			def.pattern ?? (def.pattern = datetime$1(def));
			$ZodStringFormat.init(inst, def);
		});
		const $ZodISODate = /*@__PURE__*/ $constructor("$ZodISODate", (inst, def) => {
			def.pattern ?? (def.pattern = date$1);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodISOTime = /*@__PURE__*/ $constructor("$ZodISOTime", (inst, def) => {
			def.pattern ?? (def.pattern = time$1(def));
			$ZodStringFormat.init(inst, def);
		});
		const $ZodISODuration = /*@__PURE__*/ $constructor("$ZodISODuration", (inst, def) => {
			def.pattern ?? (def.pattern = duration$1);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodIPv4 = /*@__PURE__*/ $constructor("$ZodIPv4", (inst, def) => {
			def.pattern ?? (def.pattern = ipv4);
			$ZodStringFormat.init(inst, def);
			inst._zod.bag.format = `ipv4`;
		});
		const $ZodIPv6 = /*@__PURE__*/ $constructor("$ZodIPv6", (inst, def) => {
			def.pattern ?? (def.pattern = ipv6);
			$ZodStringFormat.init(inst, def);
			inst._zod.bag.format = `ipv6`;
			inst._zod.check = (payload) => {
				try {
					new URL(`http://[${payload.value}]`);
				} catch {
					payload.issues.push({
						code: "invalid_format",
						format: "ipv6",
						input: payload.value,
						inst,
						continue: !def.abort
					});
				}
			};
		});
		const $ZodCIDRv4 = /*@__PURE__*/ $constructor("$ZodCIDRv4", (inst, def) => {
			def.pattern ?? (def.pattern = cidrv4);
			$ZodStringFormat.init(inst, def);
		});
		const $ZodCIDRv6 = /*@__PURE__*/ $constructor("$ZodCIDRv6", (inst, def) => {
			def.pattern ?? (def.pattern = cidrv6);
			$ZodStringFormat.init(inst, def);
			inst._zod.check = (payload) => {
				const parts = payload.value.split("/");
				try {
					if (parts.length !== 2) throw new Error();
					const [address, prefix] = parts;
					if (!prefix) throw new Error();
					const prefixNum = Number(prefix);
					if (`${prefixNum}` !== prefix) throw new Error();
					if (prefixNum < 0 || prefixNum > 128) throw new Error();
					new URL(`http://[${address}]`);
				} catch {
					payload.issues.push({
						code: "invalid_format",
						format: "cidrv6",
						input: payload.value,
						inst,
						continue: !def.abort
					});
				}
			};
		});
		function isValidBase64(data) {
			if (data === "") return true;
			if (/\s/.test(data)) return false;
			if (data.length % 4 !== 0) return false;
			try {
				atob(data);
				return true;
			} catch {
				return false;
			}
		}
		const $ZodBase64 = /*@__PURE__*/ $constructor("$ZodBase64", (inst, def) => {
			def.pattern ?? (def.pattern = base64);
			$ZodStringFormat.init(inst, def);
			inst._zod.bag.contentEncoding = "base64";
			inst._zod.check = (payload) => {
				if (isValidBase64(payload.value)) return;
				payload.issues.push({
					code: "invalid_format",
					format: "base64",
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		function isValidBase64URL(data) {
			if (!base64url.test(data)) return false;
			const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
			return isValidBase64(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
		}
		const $ZodBase64URL = /*@__PURE__*/ $constructor("$ZodBase64URL", (inst, def) => {
			def.pattern ?? (def.pattern = base64url);
			$ZodStringFormat.init(inst, def);
			inst._zod.bag.contentEncoding = "base64url";
			inst._zod.check = (payload) => {
				if (isValidBase64URL(payload.value)) return;
				payload.issues.push({
					code: "invalid_format",
					format: "base64url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodE164 = /*@__PURE__*/ $constructor("$ZodE164", (inst, def) => {
			def.pattern ?? (def.pattern = e164);
			$ZodStringFormat.init(inst, def);
		});
		function isValidJWT(token, algorithm = null) {
			try {
				const tokensParts = token.split(".");
				if (tokensParts.length !== 3) return false;
				const [header] = tokensParts;
				if (!header) return false;
				const parsedHeader = JSON.parse(atob(header));
				if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
				if (!parsedHeader.alg) return false;
				if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
				return true;
			} catch {
				return false;
			}
		}
		const $ZodJWT = /*@__PURE__*/ $constructor("$ZodJWT", (inst, def) => {
			$ZodStringFormat.init(inst, def);
			inst._zod.check = (payload) => {
				if (isValidJWT(payload.value, def.alg)) return;
				payload.issues.push({
					code: "invalid_format",
					format: "jwt",
					input: payload.value,
					inst,
					continue: !def.abort
				});
			};
		});
		const $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.pattern = inst._zod.bag.pattern ?? number$1;
			inst._zod.parse = (payload, _ctx) => {
				if (def.coerce) try {
					payload.value = Number(payload.value);
				} catch (_) {}
				const input = payload.value;
				if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
				const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? "Infinity" : void 0 : void 0;
				payload.issues.push({
					expected: "number",
					code: "invalid_type",
					input,
					inst,
					...received ? { received } : {}
				});
				return payload;
			};
		});
		const $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
			$ZodCheckNumberFormat.init(inst, def);
			$ZodNumber.init(inst, def);
		});
		const $ZodBoolean = /*@__PURE__*/ $constructor("$ZodBoolean", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.pattern = boolean$1;
			inst._zod.parse = (payload, _ctx) => {
				if (def.coerce) try {
					payload.value = Boolean(payload.value);
				} catch (_) {}
				const input = payload.value;
				if (typeof input === "boolean") return payload;
				payload.issues.push({
					expected: "boolean",
					code: "invalid_type",
					input,
					inst
				});
				return payload;
			};
		});
		const $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.parse = (payload) => payload;
		});
		const $ZodNever = /*@__PURE__*/ $constructor("$ZodNever", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.parse = (payload, _ctx) => {
				payload.issues.push({
					expected: "never",
					code: "invalid_type",
					input: payload.value,
					inst
				});
				return payload;
			};
		});
		function handleArrayResult(result, final, index) {
			if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
			final.value[index] = result.value;
		}
		const $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.parse = (payload, ctx) => {
				const input = payload.value;
				if (!Array.isArray(input)) {
					payload.issues.push({
						expected: "array",
						code: "invalid_type",
						input,
						inst
					});
					return payload;
				}
				payload.value = Array(input.length);
				const proms = [];
				for (let i = 0; i < input.length; i++) {
					const item = input[i];
					const result = def.element._zod.run({
						value: item,
						issues: []
					}, ctx);
					if (result instanceof Promise) proms.push(result.then((result) => handleArrayResult(result, payload, i)));
					else handleArrayResult(result, payload, i);
				}
				if (proms.length) return Promise.all(proms).then(() => payload);
				return payload;
			};
		});
		function handlePropertyResult(result, final, key, input, isOptionalIn, isOptionalOut) {
			const isPresent = key in input;
			if (result.issues.length) {
				if (isOptionalIn && isOptionalOut && !isPresent) return;
				final.issues.push(...prefixIssues(key, result.issues));
			}
			if (!isPresent && !isOptionalIn) {
				if (!result.issues.length) final.issues.push({
					code: "invalid_type",
					expected: "nonoptional",
					input: void 0,
					path: [key]
				});
				return;
			}
			if (result.value === void 0) {
				if (isPresent) final.value[key] = void 0;
			} else final.value[key] = result.value;
		}
		function normalizeDef(def) {
			const keys = Object.keys(def.shape);
			for (const k of keys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${k}": expected a Zod schema`);
			const okeys = optionalKeys(def.shape);
			return {
				...def,
				keys,
				keySet: new Set(keys),
				numKeys: keys.length,
				optionalKeys: new Set(okeys)
			};
		}
		function handleCatchall(proms, input, payload, ctx, def, inst) {
			const unrecognized = [];
			const keySet = def.keySet;
			const _catchall = def.catchall._zod;
			const t = _catchall.def.type;
			const isOptionalIn = _catchall.optin === "optional";
			const isOptionalOut = _catchall.optout === "optional";
			for (const key in input) {
				if (key === "__proto__") continue;
				if (keySet.has(key)) continue;
				if (t === "never") {
					unrecognized.push(key);
					continue;
				}
				const r = _catchall.run({
					value: input[key],
					issues: []
				}, ctx);
				if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
				else handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
			}
			if (unrecognized.length) payload.issues.push({
				code: "unrecognized_keys",
				keys: unrecognized,
				input,
				inst
			});
			if (!proms.length) return payload;
			return Promise.all(proms).then(() => {
				return payload;
			});
		}
		const $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
			$ZodType.init(inst, def);
			if (!Object.getOwnPropertyDescriptor(def, "shape")?.get) {
				const sh = def.shape;
				Object.defineProperty(def, "shape", { get: () => {
					const newSh = { ...sh };
					Object.defineProperty(def, "shape", { value: newSh });
					return newSh;
				} });
			}
			const _normalized = cached(() => normalizeDef(def));
			defineLazy(inst._zod, "propValues", () => {
				const shape = def.shape;
				const propValues = {};
				for (const key in shape) {
					const field = shape[key]._zod;
					if (field.values) {
						propValues[key] ?? (propValues[key] = /* @__PURE__ */ new Set());
						for (const v of field.values) propValues[key].add(v);
					}
				}
				return propValues;
			});
			const isObject$1 = isObject;
			const catchall = def.catchall;
			let value;
			inst._zod.parse = (payload, ctx) => {
				value ?? (value = _normalized.value);
				const input = payload.value;
				if (!isObject$1(input)) {
					payload.issues.push({
						expected: "object",
						code: "invalid_type",
						input,
						inst
					});
					return payload;
				}
				payload.value = {};
				const proms = [];
				const shape = value.shape;
				for (const key of value.keys) {
					const el = shape[key];
					const isOptionalIn = el._zod.optin === "optional";
					const isOptionalOut = el._zod.optout === "optional";
					const r = el._zod.run({
						value: input[key],
						issues: []
					}, ctx);
					if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
					else handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
				}
				if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
				return handleCatchall(proms, input, payload, ctx, _normalized.value, inst);
			};
		});
		const $ZodObjectJIT = /*@__PURE__*/ $constructor("$ZodObjectJIT", (inst, def) => {
			$ZodObject.init(inst, def);
			const superParse = inst._zod.parse;
			const _normalized = cached(() => normalizeDef(def));
			const generateFastpass = (shape) => {
				const doc = new Doc([
					"shape",
					"payload",
					"ctx"
				]);
				const normalized = _normalized.value;
				const parseStr = (key) => {
					const k = esc(key);
					return `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
				};
				doc.write(`const input = payload.value;`);
				const ids = Object.create(null);
				let counter = 0;
				for (const key of normalized.keys) ids[key] = `key_${counter++}`;
				doc.write(`const newResult = {};`);
				for (const key of normalized.keys) {
					const id = ids[key];
					const k = esc(key);
					const schema = shape[key];
					const isOptionalIn = schema?._zod?.optin === "optional";
					const isOptionalOut = schema?._zod?.optout === "optional";
					doc.write(`const ${id} = ${parseStr(key)};`);
					if (isOptionalIn && isOptionalOut) doc.write(`
        if (${id}.issues.length) {
          if (${k} in input) {
            payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
              ...iss,
              path: iss.path ? [${k}, ...iss.path] : [${k}]
            })));
          }
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
					else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${k} in input;
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
        }

        if (${id}_present) {
          if (${id}.value === undefined) {
            newResult[${k}] = undefined;
          } else {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
					else doc.write(`
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
				}
				doc.write(`payload.value = newResult;`);
				doc.write(`return payload;`);
				const fn = doc.compile();
				return (payload, ctx) => fn(shape, payload, ctx);
			};
			let fastpass;
			const isObject$2 = isObject;
			const jit = !globalConfig.jitless;
			const fastEnabled = jit && allowsEval.value;
			const catchall = def.catchall;
			let value;
			inst._zod.parse = (payload, ctx) => {
				value ?? (value = _normalized.value);
				const input = payload.value;
				if (!isObject$2(input)) {
					payload.issues.push({
						expected: "object",
						code: "invalid_type",
						input,
						inst
					});
					return payload;
				}
				if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
					if (!fastpass) fastpass = generateFastpass(def.shape);
					payload = fastpass(payload, ctx);
					if (!catchall) return payload;
					return handleCatchall([], input, payload, ctx, value, inst);
				}
				return superParse(payload, ctx);
			};
		});
		function handleUnionResults(results, final, inst, ctx) {
			for (const result of results) if (result.issues.length === 0) {
				final.value = result.value;
				return final;
			}
			const nonaborted = results.filter((r) => !aborted(r));
			if (nonaborted.length === 1) {
				final.value = nonaborted[0].value;
				return nonaborted[0];
			}
			final.issues.push({
				code: "invalid_union",
				input: final.value,
				inst,
				errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
			});
			return final;
		}
		const $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
			$ZodType.init(inst, def);
			defineLazy(inst._zod, "optin", () => def.options.some((o) => o._zod.optin === "optional") ? "optional" : void 0);
			defineLazy(inst._zod, "optout", () => def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
			defineLazy(inst._zod, "values", () => {
				if (def.options.every((o) => o._zod.values)) return new Set(def.options.flatMap((option) => Array.from(option._zod.values)));
			});
			defineLazy(inst._zod, "pattern", () => {
				if (def.options.every((o) => o._zod.pattern)) {
					const patterns = def.options.map((o) => o._zod.pattern);
					return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
				}
			});
			const first = def.options.length === 1 ? def.options[0]._zod.run : null;
			inst._zod.parse = (payload, ctx) => {
				if (first) return first(payload, ctx);
				let async = false;
				const results = [];
				for (const option of def.options) {
					const result = option._zod.run({
						value: payload.value,
						issues: []
					}, ctx);
					if (result instanceof Promise) {
						results.push(result);
						async = true;
					} else {
						if (result.issues.length === 0) return result;
						results.push(result);
					}
				}
				if (!async) return handleUnionResults(results, payload, inst, ctx);
				return Promise.all(results).then((results) => {
					return handleUnionResults(results, payload, inst, ctx);
				});
			};
		});
		const $ZodDiscriminatedUnion = /*@__PURE__*/ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
			def.inclusive = false;
			$ZodUnion.init(inst, def);
			const _super = inst._zod.parse;
			defineLazy(inst._zod, "propValues", () => {
				const propValues = {};
				for (const option of def.options) {
					const pv = option._zod.propValues;
					if (!pv || Object.keys(pv).length === 0) throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
					for (const [k, v] of Object.entries(pv)) {
						if (!propValues[k]) propValues[k] = /* @__PURE__ */ new Set();
						for (const val of v) propValues[k].add(val);
					}
				}
				return propValues;
			});
			const disc = cached(() => {
				const opts = def.options;
				const map = /* @__PURE__ */ new Map();
				for (const o of opts) {
					const values = o._zod.propValues?.[def.discriminator];
					if (!values || values.size === 0) throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(o)}"`);
					for (const v of values) {
						if (map.has(v)) throw new Error(`Duplicate discriminator value "${String(v)}"`);
						map.set(v, o);
					}
				}
				return map;
			});
			inst._zod.parse = (payload, ctx) => {
				const input = payload.value;
				if (!isObject(input)) {
					payload.issues.push({
						code: "invalid_type",
						expected: "object",
						input,
						inst
					});
					return payload;
				}
				const opt = disc.value.get(input?.[def.discriminator]);
				if (opt) return opt._zod.run(payload, ctx);
				if (def.unionFallback || ctx.direction === "backward") return _super(payload, ctx);
				payload.issues.push({
					code: "invalid_union",
					errors: [],
					note: "No matching discriminator",
					discriminator: def.discriminator,
					options: Array.from(disc.value.keys()),
					input,
					path: [def.discriminator],
					inst
				});
				return payload;
			};
		});
		const $ZodIntersection = /*@__PURE__*/ $constructor("$ZodIntersection", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.parse = (payload, ctx) => {
				const input = payload.value;
				const left = def.left._zod.run({
					value: input,
					issues: []
				}, ctx);
				const right = def.right._zod.run({
					value: input,
					issues: []
				}, ctx);
				if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left, right]) => {
					return handleIntersectionResults(payload, left, right);
				});
				return handleIntersectionResults(payload, left, right);
			};
		});
		function mergeValues(a, b) {
			if (a === b) return {
				valid: true,
				data: a
			};
			if (a instanceof Date && b instanceof Date && +a === +b) return {
				valid: true,
				data: a
			};
			if (isPlainObject(a) && isPlainObject(b)) {
				const bKeys = Object.keys(b);
				const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
				const newObj = {
					...a,
					...b
				};
				for (const key of sharedKeys) {
					const sharedValue = mergeValues(a[key], b[key]);
					if (!sharedValue.valid) return {
						valid: false,
						mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
					};
					newObj[key] = sharedValue.data;
				}
				return {
					valid: true,
					data: newObj
				};
			}
			if (Array.isArray(a) && Array.isArray(b)) {
				if (a.length !== b.length) return {
					valid: false,
					mergeErrorPath: []
				};
				const newArray = [];
				for (let index = 0; index < a.length; index++) {
					const itemA = a[index];
					const itemB = b[index];
					const sharedValue = mergeValues(itemA, itemB);
					if (!sharedValue.valid) return {
						valid: false,
						mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
					};
					newArray.push(sharedValue.data);
				}
				return {
					valid: true,
					data: newArray
				};
			}
			return {
				valid: false,
				mergeErrorPath: []
			};
		}
		function handleIntersectionResults(result, left, right) {
			const unrecKeys = /* @__PURE__ */ new Map();
			let unrecIssue;
			for (const iss of left.issues) if (iss.code === "unrecognized_keys") {
				unrecIssue ?? (unrecIssue = iss);
				for (const k of iss.keys) {
					if (!unrecKeys.has(k)) unrecKeys.set(k, {});
					unrecKeys.get(k).l = true;
				}
			} else result.issues.push(iss);
			for (const iss of right.issues) if (iss.code === "unrecognized_keys") for (const k of iss.keys) {
				if (!unrecKeys.has(k)) unrecKeys.set(k, {});
				unrecKeys.get(k).r = true;
			}
			else result.issues.push(iss);
			const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
			if (bothKeys.length && unrecIssue) result.issues.push({
				...unrecIssue,
				keys: bothKeys
			});
			if (aborted(result)) return result;
			const merged = mergeValues(left.value, right.value);
			if (!merged.valid) throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
			result.value = merged.data;
			return result;
		}
		const $ZodRecord = /*@__PURE__*/ $constructor("$ZodRecord", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.parse = (payload, ctx) => {
				const input = payload.value;
				if (!isPlainObject(input)) {
					payload.issues.push({
						expected: "record",
						code: "invalid_type",
						input,
						inst
					});
					return payload;
				}
				const proms = [];
				const values = def.keyType._zod.values;
				if (values) {
					payload.value = {};
					const recordKeys = /* @__PURE__ */ new Set();
					for (const key of values) if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
						recordKeys.add(typeof key === "number" ? key.toString() : key);
						const keyResult = def.keyType._zod.run({
							value: key,
							issues: []
						}, ctx);
						if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
						if (keyResult.issues.length) {
							payload.issues.push({
								code: "invalid_key",
								origin: "record",
								issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
								input: key,
								path: [key],
								inst
							});
							continue;
						}
						const outKey = keyResult.value;
						const result = def.valueType._zod.run({
							value: input[key],
							issues: []
						}, ctx);
						if (result instanceof Promise) proms.push(result.then((result) => {
							if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
							payload.value[outKey] = result.value;
						}));
						else {
							if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
							payload.value[outKey] = result.value;
						}
					}
					let unrecognized;
					for (const key in input) if (!recordKeys.has(key)) {
						unrecognized = unrecognized ?? [];
						unrecognized.push(key);
					}
					if (unrecognized && unrecognized.length > 0) payload.issues.push({
						code: "unrecognized_keys",
						input,
						inst,
						keys: unrecognized
					});
				} else {
					payload.value = {};
					for (const key of Reflect.ownKeys(input)) {
						if (key === "__proto__") continue;
						if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
						let keyResult = def.keyType._zod.run({
							value: key,
							issues: []
						}, ctx);
						if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
						if (typeof key === "string" && number$1.test(key) && keyResult.issues.length) {
							const retryResult = def.keyType._zod.run({
								value: Number(key),
								issues: []
							}, ctx);
							if (retryResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
							if (retryResult.issues.length === 0) keyResult = retryResult;
						}
						if (keyResult.issues.length) {
							if (def.mode === "loose") payload.value[key] = input[key];
							else payload.issues.push({
								code: "invalid_key",
								origin: "record",
								issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
								input: key,
								path: [key],
								inst
							});
							continue;
						}
						const result = def.valueType._zod.run({
							value: input[key],
							issues: []
						}, ctx);
						if (result instanceof Promise) proms.push(result.then((result) => {
							if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
							payload.value[keyResult.value] = result.value;
						}));
						else {
							if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
							payload.value[keyResult.value] = result.value;
						}
					}
				}
				if (proms.length) return Promise.all(proms).then(() => payload);
				return payload;
			};
		});
		const $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
			$ZodType.init(inst, def);
			const values = getEnumValues(def.entries);
			const valuesSet = new Set(values);
			inst._zod.values = valuesSet;
			inst._zod.pattern = new RegExp(`^(${values.filter((k) => propertyKeyTypes.has(typeof k)).map((o) => typeof o === "string" ? escapeRegex(o) : o.toString()).join("|")})$`);
			inst._zod.parse = (payload, _ctx) => {
				const input = payload.value;
				if (valuesSet.has(input)) return payload;
				payload.issues.push({
					code: "invalid_value",
					values,
					input,
					inst
				});
				return payload;
			};
		});
		const $ZodLiteral = /*@__PURE__*/ $constructor("$ZodLiteral", (inst, def) => {
			$ZodType.init(inst, def);
			if (def.values.length === 0) throw new Error("Cannot create literal schema with no valid values");
			const values = new Set(def.values);
			inst._zod.values = values;
			inst._zod.pattern = new RegExp(`^(${def.values.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$`);
			inst._zod.parse = (payload, _ctx) => {
				const input = payload.value;
				if (values.has(input)) return payload;
				payload.issues.push({
					code: "invalid_value",
					values: def.values,
					input,
					inst
				});
				return payload;
			};
		});
		const $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.optin = "optional";
			inst._zod.parse = (payload, ctx) => {
				if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
				const _out = def.transform(payload.value, payload);
				if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
					payload.value = output;
					payload.fallback = true;
					return payload;
				});
				if (_out instanceof Promise) throw new $ZodAsyncError();
				payload.value = _out;
				payload.fallback = true;
				return payload;
			};
		});
		function handleOptionalResult(result, input) {
			if (input === void 0 && (result.issues.length || result.fallback)) return {
				issues: [],
				value: void 0
			};
			return result;
		}
		const $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.optin = "optional";
			inst._zod.optout = "optional";
			defineLazy(inst._zod, "values", () => {
				return def.innerType._zod.values ? new Set([...def.innerType._zod.values, void 0]) : void 0;
			});
			defineLazy(inst._zod, "pattern", () => {
				const pattern = def.innerType._zod.pattern;
				return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
			});
			inst._zod.parse = (payload, ctx) => {
				if (def.innerType._zod.optin === "optional") {
					const input = payload.value;
					const result = def.innerType._zod.run(payload, ctx);
					if (result instanceof Promise) return result.then((r) => handleOptionalResult(r, input));
					return handleOptionalResult(result, input);
				}
				if (payload.value === void 0) return payload;
				return def.innerType._zod.run(payload, ctx);
			};
		});
		const $ZodExactOptional = /*@__PURE__*/ $constructor("$ZodExactOptional", (inst, def) => {
			$ZodOptional.init(inst, def);
			defineLazy(inst._zod, "values", () => def.innerType._zod.values);
			defineLazy(inst._zod, "pattern", () => def.innerType._zod.pattern);
			inst._zod.parse = (payload, ctx) => {
				return def.innerType._zod.run(payload, ctx);
			};
		});
		const $ZodNullable = /*@__PURE__*/ $constructor("$ZodNullable", (inst, def) => {
			$ZodType.init(inst, def);
			defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
			defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
			defineLazy(inst._zod, "pattern", () => {
				const pattern = def.innerType._zod.pattern;
				return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
			});
			defineLazy(inst._zod, "values", () => {
				return def.innerType._zod.values ? new Set([...def.innerType._zod.values, null]) : void 0;
			});
			inst._zod.parse = (payload, ctx) => {
				if (payload.value === null) return payload;
				return def.innerType._zod.run(payload, ctx);
			};
		});
		const $ZodDefault = /*@__PURE__*/ $constructor("$ZodDefault", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.optin = "optional";
			defineLazy(inst._zod, "values", () => def.innerType._zod.values);
			inst._zod.parse = (payload, ctx) => {
				if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
				if (payload.value === void 0) {
					payload.value = def.defaultValue;
					/**
					* $ZodDefault returns the default value immediately in forward direction.
					* It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
					return payload;
				}
				const result = def.innerType._zod.run(payload, ctx);
				if (result instanceof Promise) return result.then((result) => handleDefaultResult(result, def));
				return handleDefaultResult(result, def);
			};
		});
		function handleDefaultResult(payload, def) {
			if (payload.value === void 0) payload.value = def.defaultValue;
			return payload;
		}
		const $ZodPrefault = /*@__PURE__*/ $constructor("$ZodPrefault", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.optin = "optional";
			defineLazy(inst._zod, "values", () => def.innerType._zod.values);
			inst._zod.parse = (payload, ctx) => {
				if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
				if (payload.value === void 0) payload.value = def.defaultValue;
				return def.innerType._zod.run(payload, ctx);
			};
		});
		const $ZodNonOptional = /*@__PURE__*/ $constructor("$ZodNonOptional", (inst, def) => {
			$ZodType.init(inst, def);
			defineLazy(inst._zod, "values", () => {
				const v = def.innerType._zod.values;
				return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
			});
			inst._zod.parse = (payload, ctx) => {
				const result = def.innerType._zod.run(payload, ctx);
				if (result instanceof Promise) return result.then((result) => handleNonOptionalResult(result, inst));
				return handleNonOptionalResult(result, inst);
			};
		});
		function handleNonOptionalResult(payload, inst) {
			if (!payload.issues.length && payload.value === void 0) payload.issues.push({
				code: "invalid_type",
				expected: "nonoptional",
				input: payload.value,
				inst
			});
			return payload;
		}
		const $ZodCatch = /*@__PURE__*/ $constructor("$ZodCatch", (inst, def) => {
			$ZodType.init(inst, def);
			inst._zod.optin = "optional";
			defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
			defineLazy(inst._zod, "values", () => def.innerType._zod.values);
			inst._zod.parse = (payload, ctx) => {
				if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
				const result = def.innerType._zod.run(payload, ctx);
				if (result instanceof Promise) return result.then((result) => {
					payload.value = result.value;
					if (result.issues.length) {
						payload.value = def.catchValue({
							...payload,
							error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
							input: payload.value
						});
						payload.issues = [];
						payload.fallback = true;
					}
					return payload;
				});
				payload.value = result.value;
				if (result.issues.length) {
					payload.value = def.catchValue({
						...payload,
						error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
						input: payload.value
					});
					payload.issues = [];
					payload.fallback = true;
				}
				return payload;
			};
		});
		const $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
			$ZodType.init(inst, def);
			defineLazy(inst._zod, "values", () => def.in._zod.values);
			defineLazy(inst._zod, "optin", () => def.in._zod.optin);
			defineLazy(inst._zod, "optout", () => def.out._zod.optout);
			defineLazy(inst._zod, "propValues", () => def.in._zod.propValues);
			inst._zod.parse = (payload, ctx) => {
				if (ctx.direction === "backward") {
					const right = def.out._zod.run(payload, ctx);
					if (right instanceof Promise) return right.then((right) => handlePipeResult(right, def.in, ctx));
					return handlePipeResult(right, def.in, ctx);
				}
				const left = def.in._zod.run(payload, ctx);
				if (left instanceof Promise) return left.then((left) => handlePipeResult(left, def.out, ctx));
				return handlePipeResult(left, def.out, ctx);
			};
		});
		function handlePipeResult(left, next, ctx) {
			if (left.issues.length) {
				left.aborted = true;
				return left;
			}
			return next._zod.run({
				value: left.value,
				issues: left.issues,
				fallback: left.fallback
			}, ctx);
		}
		const $ZodReadonly = /*@__PURE__*/ $constructor("$ZodReadonly", (inst, def) => {
			$ZodType.init(inst, def);
			defineLazy(inst._zod, "propValues", () => def.innerType._zod.propValues);
			defineLazy(inst._zod, "values", () => def.innerType._zod.values);
			defineLazy(inst._zod, "optin", () => def.innerType?._zod?.optin);
			defineLazy(inst._zod, "optout", () => def.innerType?._zod?.optout);
			inst._zod.parse = (payload, ctx) => {
				if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
				const result = def.innerType._zod.run(payload, ctx);
				if (result instanceof Promise) return result.then(handleReadonlyResult);
				return handleReadonlyResult(result);
			};
		});
		function handleReadonlyResult(payload) {
			payload.value = Object.freeze(payload.value);
			return payload;
		}
		const $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
			$ZodCheck.init(inst, def);
			$ZodType.init(inst, def);
			inst._zod.parse = (payload, _) => {
				return payload;
			};
			inst._zod.check = (payload) => {
				const input = payload.value;
				const r = def.fn(input);
				if (r instanceof Promise) return r.then((r) => handleRefineResult(r, payload, input, inst));
				handleRefineResult(r, payload, input, inst);
			};
		});
		function handleRefineResult(result, payload, input, inst) {
			if (!result) {
				const _iss = {
					code: "custom",
					input,
					inst,
					path: [...inst._zod.def.path ?? []],
					continue: !inst._zod.def.abort
				};
				if (inst._zod.def.params) _iss.params = inst._zod.def.params;
				payload.issues.push(issue(_iss));
			}
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/registries.js
		var _a;
		var $ZodRegistry = class {
			constructor() {
				this._map = /* @__PURE__ */ new WeakMap();
				this._idmap = /* @__PURE__ */ new Map();
			}
			add(schema, ..._meta) {
				const meta = _meta[0];
				this._map.set(schema, meta);
				if (meta && typeof meta === "object" && "id" in meta) this._idmap.set(meta.id, schema);
				return this;
			}
			clear() {
				this._map = /* @__PURE__ */ new WeakMap();
				this._idmap = /* @__PURE__ */ new Map();
				return this;
			}
			remove(schema) {
				const meta = this._map.get(schema);
				if (meta && typeof meta === "object" && "id" in meta) this._idmap.delete(meta.id);
				this._map.delete(schema);
				return this;
			}
			get(schema) {
				const p = schema._zod.parent;
				if (p) {
					const pm = { ...this.get(p) ?? {} };
					delete pm.id;
					const f = {
						...pm,
						...this._map.get(schema)
					};
					return Object.keys(f).length ? f : void 0;
				}
				return this._map.get(schema);
			}
			has(schema) {
				return this._map.has(schema);
			}
		};
		function registry() {
			return new $ZodRegistry();
		}
		(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
		const globalRegistry = globalThis.__zod_globalRegistry;
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/api.js
		// @__NO_SIDE_EFFECTS__
		function _string(Class, params) {
			return new Class({
				type: "string",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _email(Class, params) {
			return new Class({
				type: "string",
				format: "email",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _guid(Class, params) {
			return new Class({
				type: "string",
				format: "guid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _uuid(Class, params) {
			return new Class({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _uuidv4(Class, params) {
			return new Class({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: false,
				version: "v4",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _uuidv6(Class, params) {
			return new Class({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: false,
				version: "v6",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _uuidv7(Class, params) {
			return new Class({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: false,
				version: "v7",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _url(Class, params) {
			return new Class({
				type: "string",
				format: "url",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _emoji(Class, params) {
			return new Class({
				type: "string",
				format: "emoji",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _nanoid(Class, params) {
			return new Class({
				type: "string",
				format: "nanoid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		/**
		* @deprecated CUID v1 is deprecated by its authors due to information leakage
		* (timestamps embedded in the id). Use {@link _cuid2} instead.
		* See https://github.com/paralleldrive/cuid.
		*/
		// @__NO_SIDE_EFFECTS__
		function _cuid(Class, params) {
			return new Class({
				type: "string",
				format: "cuid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _cuid2(Class, params) {
			return new Class({
				type: "string",
				format: "cuid2",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _ulid(Class, params) {
			return new Class({
				type: "string",
				format: "ulid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _xid(Class, params) {
			return new Class({
				type: "string",
				format: "xid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _ksuid(Class, params) {
			return new Class({
				type: "string",
				format: "ksuid",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _ipv4(Class, params) {
			return new Class({
				type: "string",
				format: "ipv4",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _ipv6(Class, params) {
			return new Class({
				type: "string",
				format: "ipv6",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _cidrv4(Class, params) {
			return new Class({
				type: "string",
				format: "cidrv4",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _cidrv6(Class, params) {
			return new Class({
				type: "string",
				format: "cidrv6",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _base64(Class, params) {
			return new Class({
				type: "string",
				format: "base64",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _base64url(Class, params) {
			return new Class({
				type: "string",
				format: "base64url",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _e164(Class, params) {
			return new Class({
				type: "string",
				format: "e164",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _jwt(Class, params) {
			return new Class({
				type: "string",
				format: "jwt",
				check: "string_format",
				abort: false,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _isoDateTime(Class, params) {
			return new Class({
				type: "string",
				format: "datetime",
				check: "string_format",
				offset: false,
				local: false,
				precision: null,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _isoDate(Class, params) {
			return new Class({
				type: "string",
				format: "date",
				check: "string_format",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _isoTime(Class, params) {
			return new Class({
				type: "string",
				format: "time",
				check: "string_format",
				precision: null,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _isoDuration(Class, params) {
			return new Class({
				type: "string",
				format: "duration",
				check: "string_format",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _number(Class, params) {
			return new Class({
				type: "number",
				checks: [],
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _int(Class, params) {
			return new Class({
				type: "number",
				check: "number_format",
				abort: false,
				format: "safeint",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _boolean(Class, params) {
			return new Class({
				type: "boolean",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _unknown(Class) {
			return new Class({ type: "unknown" });
		}
		// @__NO_SIDE_EFFECTS__
		function _never(Class, params) {
			return new Class({
				type: "never",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _lt(value, params) {
			return new $ZodCheckLessThan({
				check: "less_than",
				...normalizeParams(params),
				value,
				inclusive: false
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _lte(value, params) {
			return new $ZodCheckLessThan({
				check: "less_than",
				...normalizeParams(params),
				value,
				inclusive: true
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _gt(value, params) {
			return new $ZodCheckGreaterThan({
				check: "greater_than",
				...normalizeParams(params),
				value,
				inclusive: false
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _gte(value, params) {
			return new $ZodCheckGreaterThan({
				check: "greater_than",
				...normalizeParams(params),
				value,
				inclusive: true
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _multipleOf(value, params) {
			return new $ZodCheckMultipleOf({
				check: "multiple_of",
				...normalizeParams(params),
				value
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _maxLength(maximum, params) {
			return new $ZodCheckMaxLength({
				check: "max_length",
				...normalizeParams(params),
				maximum
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _minLength(minimum, params) {
			return new $ZodCheckMinLength({
				check: "min_length",
				...normalizeParams(params),
				minimum
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _length(length, params) {
			return new $ZodCheckLengthEquals({
				check: "length_equals",
				...normalizeParams(params),
				length
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _regex(pattern, params) {
			return new $ZodCheckRegex({
				check: "string_format",
				format: "regex",
				...normalizeParams(params),
				pattern
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _lowercase(params) {
			return new $ZodCheckLowerCase({
				check: "string_format",
				format: "lowercase",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _uppercase(params) {
			return new $ZodCheckUpperCase({
				check: "string_format",
				format: "uppercase",
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _includes(includes, params) {
			return new $ZodCheckIncludes({
				check: "string_format",
				format: "includes",
				...normalizeParams(params),
				includes
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _startsWith(prefix, params) {
			return new $ZodCheckStartsWith({
				check: "string_format",
				format: "starts_with",
				...normalizeParams(params),
				prefix
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _endsWith(suffix, params) {
			return new $ZodCheckEndsWith({
				check: "string_format",
				format: "ends_with",
				...normalizeParams(params),
				suffix
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _overwrite(tx) {
			return new $ZodCheckOverwrite({
				check: "overwrite",
				tx
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _normalize(form) {
			return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
		}
		// @__NO_SIDE_EFFECTS__
		function _trim() {
			return /* @__PURE__ */ _overwrite((input) => input.trim());
		}
		// @__NO_SIDE_EFFECTS__
		function _toLowerCase() {
			return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
		}
		// @__NO_SIDE_EFFECTS__
		function _toUpperCase() {
			return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
		}
		// @__NO_SIDE_EFFECTS__
		function _slugify() {
			return /* @__PURE__ */ _overwrite((input) => slugify(input));
		}
		// @__NO_SIDE_EFFECTS__
		function _array(Class, element, params) {
			return new Class({
				type: "array",
				element,
				...normalizeParams(params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _refine(Class, fn, _params) {
			return new Class({
				type: "custom",
				check: "custom",
				fn,
				...normalizeParams(_params)
			});
		}
		// @__NO_SIDE_EFFECTS__
		function _superRefine(fn, params) {
			const ch = /* @__PURE__ */ _check((payload) => {
				payload.addIssue = (issue$2) => {
					if (typeof issue$2 === "string") payload.issues.push(issue(issue$2, payload.value, ch._zod.def));
					else {
						const _issue = issue$2;
						if (_issue.fatal) _issue.continue = false;
						_issue.code ?? (_issue.code = "custom");
						_issue.input ?? (_issue.input = payload.value);
						_issue.inst ?? (_issue.inst = ch);
						_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
						payload.issues.push(issue(_issue));
					}
				};
				return fn(payload.value, payload);
			}, params);
			return ch;
		}
		// @__NO_SIDE_EFFECTS__
		function _check(fn, params) {
			const ch = new $ZodCheck({
				check: "custom",
				...normalizeParams(params)
			});
			ch._zod.check = fn;
			return ch;
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/to-json-schema.js
		function initializeContext(params) {
			let target = params?.target ?? "draft-2020-12";
			if (target === "draft-4") target = "draft-04";
			if (target === "draft-7") target = "draft-07";
			return {
				processors: params.processors ?? {},
				metadataRegistry: params?.metadata ?? globalRegistry,
				target,
				unrepresentable: params?.unrepresentable ?? "throw",
				override: params?.override ?? (() => {}),
				io: params?.io ?? "output",
				counter: 0,
				seen: /* @__PURE__ */ new Map(),
				cycles: params?.cycles ?? "ref",
				reused: params?.reused ?? "inline",
				external: params?.external ?? void 0
			};
		}
		function process(schema, ctx, _params = {
			path: [],
			schemaPath: []
		}) {
			var _a;
			const def = schema._zod.def;
			const seen = ctx.seen.get(schema);
			if (seen) {
				seen.count++;
				if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
				return seen.schema;
			}
			const result = {
				schema: {},
				count: 1,
				cycle: void 0,
				path: _params.path
			};
			ctx.seen.set(schema, result);
			const overrideSchema = schema._zod.toJSONSchema?.();
			if (overrideSchema) result.schema = overrideSchema;
			else {
				const params = {
					..._params,
					schemaPath: [..._params.schemaPath, schema],
					path: _params.path
				};
				if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
				else {
					const _json = result.schema;
					const processor = ctx.processors[def.type];
					if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
					processor(schema, ctx, _json, params);
				}
				const parent = schema._zod.parent;
				if (parent) {
					if (!result.ref) result.ref = parent;
					process(parent, ctx, params);
					ctx.seen.get(parent).isParent = true;
				}
			}
			const meta = ctx.metadataRegistry.get(schema);
			if (meta) Object.assign(result.schema, meta);
			if (ctx.io === "input" && isTransforming(schema)) {
				delete result.schema.examples;
				delete result.schema.default;
			}
			if (ctx.io === "input" && "_prefault" in result.schema) (_a = result.schema).default ?? (_a.default = result.schema._prefault);
			delete result.schema._prefault;
			return ctx.seen.get(schema).schema;
		}
		function extractDefs(ctx, schema) {
			const root = ctx.seen.get(schema);
			if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
			const idToSchema = /* @__PURE__ */ new Map();
			for (const entry of ctx.seen.entries()) {
				const id = ctx.metadataRegistry.get(entry[0])?.id;
				if (id) {
					const existing = idToSchema.get(id);
					if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
					idToSchema.set(id, entry[0]);
				}
			}
			const makeURI = (entry) => {
				const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
				if (ctx.external) {
					const externalId = ctx.external.registry.get(entry[0])?.id;
					const uriGenerator = ctx.external.uri ?? ((id) => id);
					if (externalId) return { ref: uriGenerator(externalId) };
					const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
					entry[1].defId = id;
					return {
						defId: id,
						ref: `${uriGenerator("__shared")}#/${defsSegment}/${id}`
					};
				}
				if (entry[1] === root) return { ref: "#" };
				const defUriPrefix = `#/${defsSegment}/`;
				const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
				return {
					defId,
					ref: defUriPrefix + defId
				};
			};
			const extractToDef = (entry) => {
				if (entry[1].schema.$ref) return;
				const seen = entry[1];
				const { ref, defId } = makeURI(entry);
				seen.def = { ...seen.schema };
				if (defId) seen.defId = defId;
				const schema = seen.schema;
				for (const key in schema) delete schema[key];
				schema.$ref = ref;
			};
			if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
				const seen = entry[1];
				if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
			}
			for (const entry of ctx.seen.entries()) {
				const seen = entry[1];
				if (schema === entry[0]) {
					extractToDef(entry);
					continue;
				}
				if (ctx.external) {
					const ext = ctx.external.registry.get(entry[0])?.id;
					if (schema !== entry[0] && ext) {
						extractToDef(entry);
						continue;
					}
				}
				if (ctx.metadataRegistry.get(entry[0])?.id) {
					extractToDef(entry);
					continue;
				}
				if (seen.cycle) {
					extractToDef(entry);
					continue;
				}
				if (seen.count > 1) {
					if (ctx.reused === "ref") {
						extractToDef(entry);
						continue;
					}
				}
			}
		}
		function finalize(ctx, schema) {
			const root = ctx.seen.get(schema);
			if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
			const flattenRef = (zodSchema) => {
				const seen = ctx.seen.get(zodSchema);
				if (seen.ref === null) return;
				const schema = seen.def ?? seen.schema;
				const _cached = { ...schema };
				const ref = seen.ref;
				seen.ref = null;
				if (ref) {
					flattenRef(ref);
					const refSeen = ctx.seen.get(ref);
					const refSchema = refSeen.schema;
					if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
						schema.allOf = schema.allOf ?? [];
						schema.allOf.push(refSchema);
					} else Object.assign(schema, refSchema);
					Object.assign(schema, _cached);
					if (zodSchema._zod.parent === ref) for (const key in schema) {
						if (key === "$ref" || key === "allOf") continue;
						if (!(key in _cached)) delete schema[key];
					}
					if (refSchema.$ref && refSeen.def) for (const key in schema) {
						if (key === "$ref" || key === "allOf") continue;
						if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) delete schema[key];
					}
				}
				const parent = zodSchema._zod.parent;
				if (parent && parent !== ref) {
					flattenRef(parent);
					const parentSeen = ctx.seen.get(parent);
					if (parentSeen?.schema.$ref) {
						schema.$ref = parentSeen.schema.$ref;
						if (parentSeen.def) for (const key in schema) {
							if (key === "$ref" || key === "allOf") continue;
							if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) delete schema[key];
						}
					}
				}
				ctx.override({
					zodSchema,
					jsonSchema: schema,
					path: seen.path ?? []
				});
			};
			for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
			const result = {};
			if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
			else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
			else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
			else if (ctx.target === "openapi-3.0") {}
			if (ctx.external?.uri) {
				const id = ctx.external.registry.get(schema)?.id;
				if (!id) throw new Error("Schema is missing an `id` property");
				result.$id = ctx.external.uri(id);
			}
			Object.assign(result, root.def ?? root.schema);
			const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
			if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
			const defs = ctx.external?.defs ?? {};
			for (const entry of ctx.seen.entries()) {
				const seen = entry[1];
				if (seen.def && seen.defId) {
					if (seen.def.id === seen.defId) delete seen.def.id;
					defs[seen.defId] = seen.def;
				}
			}
			if (ctx.external) {} else if (Object.keys(defs).length > 0) if (ctx.target === "draft-2020-12") result.$defs = defs;
			else result.definitions = defs;
			try {
				const finalized = JSON.parse(JSON.stringify(result));
				Object.defineProperty(finalized, "~standard", {
					value: {
						...schema["~standard"],
						jsonSchema: {
							input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
							output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
						}
					},
					enumerable: false,
					writable: false
				});
				return finalized;
			} catch (_err) {
				throw new Error("Error converting schema to JSON.");
			}
		}
		function isTransforming(_schema, _ctx) {
			const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
			if (ctx.seen.has(_schema)) return false;
			ctx.seen.add(_schema);
			const def = _schema._zod.def;
			if (def.type === "transform") return true;
			if (def.type === "array") return isTransforming(def.element, ctx);
			if (def.type === "set") return isTransforming(def.valueType, ctx);
			if (def.type === "lazy") return isTransforming(def.getter(), ctx);
			if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault") return isTransforming(def.innerType, ctx);
			if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
			if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
			if (def.type === "pipe") {
				if (_schema._zod.traits.has("$ZodCodec")) return true;
				return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
			}
			if (def.type === "object") {
				for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
				return false;
			}
			if (def.type === "union") {
				for (const option of def.options) if (isTransforming(option, ctx)) return true;
				return false;
			}
			if (def.type === "tuple") {
				for (const item of def.items) if (isTransforming(item, ctx)) return true;
				if (def.rest && isTransforming(def.rest, ctx)) return true;
				return false;
			}
			return false;
		}
		/**
		* Creates a toJSONSchema method for a schema instance.
		* This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
		*/
		const createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
			const ctx = initializeContext({
				...params,
				processors
			});
			process(schema, ctx);
			extractDefs(ctx, schema);
			return finalize(ctx, schema);
		};
		const createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
			const { libraryOptions, target } = params ?? {};
			const ctx = initializeContext({
				...libraryOptions ?? {},
				target,
				io,
				processors
			});
			process(schema, ctx);
			extractDefs(ctx, schema);
			return finalize(ctx, schema);
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/core/json-schema-processors.js
		const formatMap = {
			guid: "uuid",
			url: "uri",
			datetime: "date-time",
			json_string: "json-string",
			regex: ""
		};
		const stringProcessor = (schema, ctx, _json, _params) => {
			const json = _json;
			json.type = "string";
			const { minimum, maximum, format, patterns, contentEncoding } = schema._zod.bag;
			if (typeof minimum === "number") json.minLength = minimum;
			if (typeof maximum === "number") json.maxLength = maximum;
			if (format) {
				json.format = formatMap[format] ?? format;
				if (json.format === "") delete json.format;
				if (format === "time") delete json.format;
			}
			if (contentEncoding) json.contentEncoding = contentEncoding;
			if (patterns && patterns.size > 0) {
				const regexes = [...patterns];
				if (regexes.length === 1) json.pattern = regexes[0].source;
				else if (regexes.length > 1) json.allOf = [...regexes.map((regex) => ({
					...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
					pattern: regex.source
				}))];
			}
		};
		const numberProcessor = (schema, ctx, _json, _params) => {
			const json = _json;
			const { minimum, maximum, format, multipleOf, exclusiveMaximum, exclusiveMinimum } = schema._zod.bag;
			if (typeof format === "string" && format.includes("int")) json.type = "integer";
			else json.type = "number";
			const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
			const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
			const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
			if (exMin) if (legacy) {
				json.minimum = exclusiveMinimum;
				json.exclusiveMinimum = true;
			} else json.exclusiveMinimum = exclusiveMinimum;
			else if (typeof minimum === "number") json.minimum = minimum;
			if (exMax) if (legacy) {
				json.maximum = exclusiveMaximum;
				json.exclusiveMaximum = true;
			} else json.exclusiveMaximum = exclusiveMaximum;
			else if (typeof maximum === "number") json.maximum = maximum;
			if (typeof multipleOf === "number") json.multipleOf = multipleOf;
		};
		const booleanProcessor = (_schema, _ctx, json, _params) => {
			json.type = "boolean";
		};
		const neverProcessor = (_schema, _ctx, json, _params) => {
			json.not = {};
		};
		const enumProcessor = (schema, _ctx, json, _params) => {
			const def = schema._zod.def;
			const values = getEnumValues(def.entries);
			if (values.every((v) => typeof v === "number")) json.type = "number";
			if (values.every((v) => typeof v === "string")) json.type = "string";
			json.enum = values;
		};
		const literalProcessor = (schema, ctx, json, _params) => {
			const def = schema._zod.def;
			const vals = [];
			for (const val of def.values) if (val === void 0) {
				if (ctx.unrepresentable === "throw") throw new Error("Literal `undefined` cannot be represented in JSON Schema");
			} else if (typeof val === "bigint") if (ctx.unrepresentable === "throw") throw new Error("BigInt literals cannot be represented in JSON Schema");
			else vals.push(Number(val));
			else vals.push(val);
			if (vals.length === 0) {} else if (vals.length === 1) {
				const val = vals[0];
				json.type = val === null ? "null" : typeof val;
				if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") json.enum = [val];
				else json.const = val;
			} else {
				if (vals.every((v) => typeof v === "number")) json.type = "number";
				if (vals.every((v) => typeof v === "string")) json.type = "string";
				if (vals.every((v) => typeof v === "boolean")) json.type = "boolean";
				if (vals.every((v) => v === null)) json.type = "null";
				json.enum = vals;
			}
		};
		const customProcessor = (_schema, ctx, _json, _params) => {
			if (ctx.unrepresentable === "throw") throw new Error("Custom types cannot be represented in JSON Schema");
		};
		const transformProcessor = (_schema, ctx, _json, _params) => {
			if (ctx.unrepresentable === "throw") throw new Error("Transforms cannot be represented in JSON Schema");
		};
		const arrayProcessor = (schema, ctx, _json, params) => {
			const json = _json;
			const def = schema._zod.def;
			const { minimum, maximum } = schema._zod.bag;
			if (typeof minimum === "number") json.minItems = minimum;
			if (typeof maximum === "number") json.maxItems = maximum;
			json.type = "array";
			json.items = process(def.element, ctx, {
				...params,
				path: [...params.path, "items"]
			});
		};
		const objectProcessor = (schema, ctx, _json, params) => {
			const json = _json;
			const def = schema._zod.def;
			json.type = "object";
			json.properties = {};
			const shape = def.shape;
			for (const key in shape) json.properties[key] = process(shape[key], ctx, {
				...params,
				path: [
					...params.path,
					"properties",
					key
				]
			});
			const allKeys = new Set(Object.keys(shape));
			const requiredKeys = new Set([...allKeys].filter((key) => {
				const v = def.shape[key]._zod;
				if (ctx.io === "input") return v.optin === void 0;
				else return v.optout === void 0;
			}));
			if (requiredKeys.size > 0) json.required = Array.from(requiredKeys);
			if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
			else if (!def.catchall) {
				if (ctx.io === "output") json.additionalProperties = false;
			} else if (def.catchall) json.additionalProperties = process(def.catchall, ctx, {
				...params,
				path: [...params.path, "additionalProperties"]
			});
		};
		const unionProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			const isExclusive = def.inclusive === false;
			const options = def.options.map((x, i) => process(x, ctx, {
				...params,
				path: [
					...params.path,
					isExclusive ? "oneOf" : "anyOf",
					i
				]
			}));
			if (isExclusive) json.oneOf = options;
			else json.anyOf = options;
		};
		const intersectionProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			const a = process(def.left, ctx, {
				...params,
				path: [
					...params.path,
					"allOf",
					0
				]
			});
			const b = process(def.right, ctx, {
				...params,
				path: [
					...params.path,
					"allOf",
					1
				]
			});
			const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
			json.allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
		};
		const recordProcessor = (schema, ctx, _json, params) => {
			const json = _json;
			const def = schema._zod.def;
			json.type = "object";
			const keyType = def.keyType;
			const patterns = keyType._zod.bag?.patterns;
			if (def.mode === "loose" && patterns && patterns.size > 0) {
				const valueSchema = process(def.valueType, ctx, {
					...params,
					path: [
						...params.path,
						"patternProperties",
						"*"
					]
				});
				json.patternProperties = {};
				for (const pattern of patterns) json.patternProperties[pattern.source] = valueSchema;
			} else {
				if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") json.propertyNames = process(def.keyType, ctx, {
					...params,
					path: [...params.path, "propertyNames"]
				});
				json.additionalProperties = process(def.valueType, ctx, {
					...params,
					path: [...params.path, "additionalProperties"]
				});
			}
			const keyValues = keyType._zod.values;
			if (keyValues) {
				const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
				if (validKeyValues.length > 0) json.required = validKeyValues;
			}
		};
		const nullableProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			const inner = process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			if (ctx.target === "openapi-3.0") {
				seen.ref = def.innerType;
				json.nullable = true;
			} else json.anyOf = [inner, { type: "null" }];
		};
		const nonoptionalProcessor = (schema, ctx, _json, params) => {
			const def = schema._zod.def;
			process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = def.innerType;
		};
		const defaultProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = def.innerType;
			json.default = JSON.parse(JSON.stringify(def.defaultValue));
		};
		const prefaultProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = def.innerType;
			if (ctx.io === "input") json._prefault = JSON.parse(JSON.stringify(def.defaultValue));
		};
		const catchProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = def.innerType;
			let catchValue;
			try {
				catchValue = def.catchValue(void 0);
			} catch {
				throw new Error("Dynamic catch values are not supported in JSON Schema");
			}
			json.default = catchValue;
		};
		const pipeProcessor = (schema, ctx, _json, params) => {
			const def = schema._zod.def;
			const inIsTransform = def.in._zod.traits.has("$ZodTransform");
			const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
			process(innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = innerType;
		};
		const readonlyProcessor = (schema, ctx, json, params) => {
			const def = schema._zod.def;
			process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = def.innerType;
			json.readOnly = true;
		};
		const optionalProcessor = (schema, ctx, _json, params) => {
			const def = schema._zod.def;
			process(def.innerType, ctx, params);
			const seen = ctx.seen.get(schema);
			seen.ref = def.innerType;
		};
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/classic/iso.js
		const ZodISODateTime = /*@__PURE__*/ $constructor("ZodISODateTime", (inst, def) => {
			$ZodISODateTime.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		function datetime(params) {
			return /* @__PURE__ */ _isoDateTime(ZodISODateTime, params);
		}
		const ZodISODate = /*@__PURE__*/ $constructor("ZodISODate", (inst, def) => {
			$ZodISODate.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		function date(params) {
			return /* @__PURE__ */ _isoDate(ZodISODate, params);
		}
		const ZodISOTime = /*@__PURE__*/ $constructor("ZodISOTime", (inst, def) => {
			$ZodISOTime.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		function time(params) {
			return /* @__PURE__ */ _isoTime(ZodISOTime, params);
		}
		const ZodISODuration = /*@__PURE__*/ $constructor("ZodISODuration", (inst, def) => {
			$ZodISODuration.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		function duration(params) {
			return /* @__PURE__ */ _isoDuration(ZodISODuration, params);
		}
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/classic/errors.js
		const initializer = (inst, issues) => {
			$ZodError.init(inst, issues);
			inst.name = "ZodError";
			Object.defineProperties(inst, {
				format: { value: (mapper) => formatError(inst, mapper) },
				flatten: { value: (mapper) => flattenError(inst, mapper) },
				addIssue: { value: (issue) => {
					inst.issues.push(issue);
					inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
				} },
				addIssues: { value: (issues) => {
					inst.issues.push(...issues);
					inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
				} },
				isEmpty: { get() {
					return inst.issues.length === 0;
				} }
			});
		};
		const ZodRealError = /*@__PURE__*/ $constructor("ZodError", initializer, { Parent: Error });
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/classic/parse.js
		const parse = /* @__PURE__ */ _parse(ZodRealError);
		const parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
		const safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
		const safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
		const encode = /* @__PURE__ */ _encode(ZodRealError);
		const decode = /* @__PURE__ */ _decode(ZodRealError);
		const encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
		const decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
		const safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
		const safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
		const safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
		const safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
		//#endregion
		//#region ../../dsh-upgrades/upgrade-0.2.2-alpha.2/node_modules/.pnpm/zod@4.4.3/node_modules/zod/v4/classic/schemas.js
		const _installedGroups = /* @__PURE__ */ new WeakMap();
		function _installLazyMethods(inst, group, methods) {
			const proto = Object.getPrototypeOf(inst);
			let installed = _installedGroups.get(proto);
			if (!installed) {
				installed = /* @__PURE__ */ new Set();
				_installedGroups.set(proto, installed);
			}
			if (installed.has(group)) return;
			installed.add(group);
			for (const key in methods) {
				const fn = methods[key];
				Object.defineProperty(proto, key, {
					configurable: true,
					enumerable: false,
					get() {
						const bound = fn.bind(this);
						Object.defineProperty(this, key, {
							configurable: true,
							writable: true,
							enumerable: true,
							value: bound
						});
						return bound;
					},
					set(v) {
						Object.defineProperty(this, key, {
							configurable: true,
							writable: true,
							enumerable: true,
							value: v
						});
					}
				});
			}
		}
		const ZodType = /*@__PURE__*/ $constructor("ZodType", (inst, def) => {
			$ZodType.init(inst, def);
			Object.assign(inst["~standard"], { jsonSchema: {
				input: createStandardJSONSchemaMethod(inst, "input"),
				output: createStandardJSONSchemaMethod(inst, "output")
			} });
			inst.toJSONSchema = createToJSONSchemaMethod(inst, {});
			inst.def = def;
			inst.type = def.type;
			Object.defineProperty(inst, "_def", { value: def });
			inst.parse = (data, params) => parse(inst, data, params, { callee: inst.parse });
			inst.safeParse = (data, params) => safeParse(inst, data, params);
			inst.parseAsync = async (data, params) => parseAsync(inst, data, params, { callee: inst.parseAsync });
			inst.safeParseAsync = async (data, params) => safeParseAsync(inst, data, params);
			inst.spa = inst.safeParseAsync;
			inst.encode = (data, params) => encode(inst, data, params);
			inst.decode = (data, params) => decode(inst, data, params);
			inst.encodeAsync = async (data, params) => encodeAsync(inst, data, params);
			inst.decodeAsync = async (data, params) => decodeAsync(inst, data, params);
			inst.safeEncode = (data, params) => safeEncode(inst, data, params);
			inst.safeDecode = (data, params) => safeDecode(inst, data, params);
			inst.safeEncodeAsync = async (data, params) => safeEncodeAsync(inst, data, params);
			inst.safeDecodeAsync = async (data, params) => safeDecodeAsync(inst, data, params);
			_installLazyMethods(inst, "ZodType", {
				check(...chks) {
					const def = this.def;
					return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
						check: ch,
						def: { check: "custom" },
						onattach: []
					} } : ch)] }), { parent: true });
				},
				with(...chks) {
					return this.check(...chks);
				},
				clone(def, params) {
					return clone(this, def, params);
				},
				brand() {
					return this;
				},
				register(reg, meta) {
					reg.add(this, meta);
					return this;
				},
				refine(check, params) {
					return this.check(refine(check, params));
				},
				superRefine(refinement, params) {
					return this.check(superRefine(refinement, params));
				},
				overwrite(fn) {
					return this.check(/* @__PURE__ */ _overwrite(fn));
				},
				optional() {
					return optional(this);
				},
				exactOptional() {
					return exactOptional(this);
				},
				nullable() {
					return nullable(this);
				},
				nullish() {
					return optional(nullable(this));
				},
				nonoptional(params) {
					return nonoptional(this, params);
				},
				array() {
					return array(this);
				},
				or(arg) {
					return union([this, arg]);
				},
				and(arg) {
					return intersection(this, arg);
				},
				transform(tx) {
					return pipe(this, transform(tx));
				},
				default(d) {
					return _default(this, d);
				},
				prefault(d) {
					return prefault(this, d);
				},
				catch(params) {
					return _catch(this, params);
				},
				pipe(target) {
					return pipe(this, target);
				},
				readonly() {
					return readonly(this);
				},
				describe(description) {
					const cl = this.clone();
					globalRegistry.add(cl, { description });
					return cl;
				},
				meta(...args) {
					if (args.length === 0) return globalRegistry.get(this);
					const cl = this.clone();
					globalRegistry.add(cl, args[0]);
					return cl;
				},
				isOptional() {
					return this.safeParse(void 0).success;
				},
				isNullable() {
					return this.safeParse(null).success;
				},
				apply(fn) {
					return fn(this);
				}
			});
			Object.defineProperty(inst, "description", {
				get() {
					return globalRegistry.get(inst)?.description;
				},
				configurable: true
			});
			return inst;
		});
		/** @internal */
		const _ZodString = /*@__PURE__*/ $constructor("_ZodString", (inst, def) => {
			$ZodString.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
			const bag = inst._zod.bag;
			inst.format = bag.format ?? null;
			inst.minLength = bag.minimum ?? null;
			inst.maxLength = bag.maximum ?? null;
			_installLazyMethods(inst, "_ZodString", {
				regex(...args) {
					return this.check(/* @__PURE__ */ _regex(...args));
				},
				includes(...args) {
					return this.check(/* @__PURE__ */ _includes(...args));
				},
				startsWith(...args) {
					return this.check(/* @__PURE__ */ _startsWith(...args));
				},
				endsWith(...args) {
					return this.check(/* @__PURE__ */ _endsWith(...args));
				},
				min(...args) {
					return this.check(/* @__PURE__ */ _minLength(...args));
				},
				max(...args) {
					return this.check(/* @__PURE__ */ _maxLength(...args));
				},
				length(...args) {
					return this.check(/* @__PURE__ */ _length(...args));
				},
				nonempty(...args) {
					return this.check(/* @__PURE__ */ _minLength(1, ...args));
				},
				lowercase(params) {
					return this.check(/* @__PURE__ */ _lowercase(params));
				},
				uppercase(params) {
					return this.check(/* @__PURE__ */ _uppercase(params));
				},
				trim() {
					return this.check(/* @__PURE__ */ _trim());
				},
				normalize(...args) {
					return this.check(/* @__PURE__ */ _normalize(...args));
				},
				toLowerCase() {
					return this.check(/* @__PURE__ */ _toLowerCase());
				},
				toUpperCase() {
					return this.check(/* @__PURE__ */ _toUpperCase());
				},
				slugify() {
					return this.check(/* @__PURE__ */ _slugify());
				}
			});
		});
		const ZodString = /*@__PURE__*/ $constructor("ZodString", (inst, def) => {
			$ZodString.init(inst, def);
			_ZodString.init(inst, def);
			inst.email = (params) => inst.check(/* @__PURE__ */ _email(ZodEmail, params));
			inst.url = (params) => inst.check(/* @__PURE__ */ _url(ZodURL, params));
			inst.jwt = (params) => inst.check(/* @__PURE__ */ _jwt(ZodJWT, params));
			inst.emoji = (params) => inst.check(/* @__PURE__ */ _emoji(ZodEmoji, params));
			inst.guid = (params) => inst.check(/* @__PURE__ */ _guid(ZodGUID, params));
			inst.uuid = (params) => inst.check(/* @__PURE__ */ _uuid(ZodUUID, params));
			inst.uuidv4 = (params) => inst.check(/* @__PURE__ */ _uuidv4(ZodUUID, params));
			inst.uuidv6 = (params) => inst.check(/* @__PURE__ */ _uuidv6(ZodUUID, params));
			inst.uuidv7 = (params) => inst.check(/* @__PURE__ */ _uuidv7(ZodUUID, params));
			inst.nanoid = (params) => inst.check(/* @__PURE__ */ _nanoid(ZodNanoID, params));
			inst.guid = (params) => inst.check(/* @__PURE__ */ _guid(ZodGUID, params));
			inst.cuid = (params) => inst.check(/* @__PURE__ */ _cuid(ZodCUID, params));
			inst.cuid2 = (params) => inst.check(/* @__PURE__ */ _cuid2(ZodCUID2, params));
			inst.ulid = (params) => inst.check(/* @__PURE__ */ _ulid(ZodULID, params));
			inst.base64 = (params) => inst.check(/* @__PURE__ */ _base64(ZodBase64, params));
			inst.base64url = (params) => inst.check(/* @__PURE__ */ _base64url(ZodBase64URL, params));
			inst.xid = (params) => inst.check(/* @__PURE__ */ _xid(ZodXID, params));
			inst.ksuid = (params) => inst.check(/* @__PURE__ */ _ksuid(ZodKSUID, params));
			inst.ipv4 = (params) => inst.check(/* @__PURE__ */ _ipv4(ZodIPv4, params));
			inst.ipv6 = (params) => inst.check(/* @__PURE__ */ _ipv6(ZodIPv6, params));
			inst.cidrv4 = (params) => inst.check(/* @__PURE__ */ _cidrv4(ZodCIDRv4, params));
			inst.cidrv6 = (params) => inst.check(/* @__PURE__ */ _cidrv6(ZodCIDRv6, params));
			inst.e164 = (params) => inst.check(/* @__PURE__ */ _e164(ZodE164, params));
			inst.datetime = (params) => inst.check(datetime(params));
			inst.date = (params) => inst.check(date(params));
			inst.time = (params) => inst.check(time(params));
			inst.duration = (params) => inst.check(duration(params));
		});
		function string(params) {
			return /* @__PURE__ */ _string(ZodString, params);
		}
		const ZodStringFormat = /*@__PURE__*/ $constructor("ZodStringFormat", (inst, def) => {
			$ZodStringFormat.init(inst, def);
			_ZodString.init(inst, def);
		});
		const ZodEmail = /*@__PURE__*/ $constructor("ZodEmail", (inst, def) => {
			$ZodEmail.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodGUID = /*@__PURE__*/ $constructor("ZodGUID", (inst, def) => {
			$ZodGUID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodUUID = /*@__PURE__*/ $constructor("ZodUUID", (inst, def) => {
			$ZodUUID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		function uuid(params) {
			return /* @__PURE__ */ _uuid(ZodUUID, params);
		}
		const ZodURL = /*@__PURE__*/ $constructor("ZodURL", (inst, def) => {
			$ZodURL.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodEmoji = /*@__PURE__*/ $constructor("ZodEmoji", (inst, def) => {
			$ZodEmoji.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodNanoID = /*@__PURE__*/ $constructor("ZodNanoID", (inst, def) => {
			$ZodNanoID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		/**
		* @deprecated CUID v1 is deprecated by its authors due to information leakage
		* (timestamps embedded in the id). Use {@link ZodCUID2} instead.
		* See https://github.com/paralleldrive/cuid.
		*/
		const ZodCUID = /*@__PURE__*/ $constructor("ZodCUID", (inst, def) => {
			$ZodCUID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodCUID2 = /*@__PURE__*/ $constructor("ZodCUID2", (inst, def) => {
			$ZodCUID2.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodULID = /*@__PURE__*/ $constructor("ZodULID", (inst, def) => {
			$ZodULID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodXID = /*@__PURE__*/ $constructor("ZodXID", (inst, def) => {
			$ZodXID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodKSUID = /*@__PURE__*/ $constructor("ZodKSUID", (inst, def) => {
			$ZodKSUID.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodIPv4 = /*@__PURE__*/ $constructor("ZodIPv4", (inst, def) => {
			$ZodIPv4.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodIPv6 = /*@__PURE__*/ $constructor("ZodIPv6", (inst, def) => {
			$ZodIPv6.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodCIDRv4 = /*@__PURE__*/ $constructor("ZodCIDRv4", (inst, def) => {
			$ZodCIDRv4.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodCIDRv6 = /*@__PURE__*/ $constructor("ZodCIDRv6", (inst, def) => {
			$ZodCIDRv6.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodBase64 = /*@__PURE__*/ $constructor("ZodBase64", (inst, def) => {
			$ZodBase64.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodBase64URL = /*@__PURE__*/ $constructor("ZodBase64URL", (inst, def) => {
			$ZodBase64URL.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodE164 = /*@__PURE__*/ $constructor("ZodE164", (inst, def) => {
			$ZodE164.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodJWT = /*@__PURE__*/ $constructor("ZodJWT", (inst, def) => {
			$ZodJWT.init(inst, def);
			ZodStringFormat.init(inst, def);
		});
		const ZodNumber = /*@__PURE__*/ $constructor("ZodNumber", (inst, def) => {
			$ZodNumber.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
			_installLazyMethods(inst, "ZodNumber", {
				gt(value, params) {
					return this.check(/* @__PURE__ */ _gt(value, params));
				},
				gte(value, params) {
					return this.check(/* @__PURE__ */ _gte(value, params));
				},
				min(value, params) {
					return this.check(/* @__PURE__ */ _gte(value, params));
				},
				lt(value, params) {
					return this.check(/* @__PURE__ */ _lt(value, params));
				},
				lte(value, params) {
					return this.check(/* @__PURE__ */ _lte(value, params));
				},
				max(value, params) {
					return this.check(/* @__PURE__ */ _lte(value, params));
				},
				int(params) {
					return this.check(int(params));
				},
				safe(params) {
					return this.check(int(params));
				},
				positive(params) {
					return this.check(/* @__PURE__ */ _gt(0, params));
				},
				nonnegative(params) {
					return this.check(/* @__PURE__ */ _gte(0, params));
				},
				negative(params) {
					return this.check(/* @__PURE__ */ _lt(0, params));
				},
				nonpositive(params) {
					return this.check(/* @__PURE__ */ _lte(0, params));
				},
				multipleOf(value, params) {
					return this.check(/* @__PURE__ */ _multipleOf(value, params));
				},
				step(value, params) {
					return this.check(/* @__PURE__ */ _multipleOf(value, params));
				},
				finite() {
					return this;
				}
			});
			const bag = inst._zod.bag;
			inst.minValue = Math.max(bag.minimum ?? Number.NEGATIVE_INFINITY, bag.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null;
			inst.maxValue = Math.min(bag.maximum ?? Number.POSITIVE_INFINITY, bag.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null;
			inst.isInt = (bag.format ?? "").includes("int") || Number.isSafeInteger(bag.multipleOf ?? .5);
			inst.isFinite = true;
			inst.format = bag.format ?? null;
		});
		function number(params) {
			return /* @__PURE__ */ _number(ZodNumber, params);
		}
		const ZodNumberFormat = /*@__PURE__*/ $constructor("ZodNumberFormat", (inst, def) => {
			$ZodNumberFormat.init(inst, def);
			ZodNumber.init(inst, def);
		});
		function int(params) {
			return /* @__PURE__ */ _int(ZodNumberFormat, params);
		}
		const ZodBoolean = /*@__PURE__*/ $constructor("ZodBoolean", (inst, def) => {
			$ZodBoolean.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
		});
		function boolean(params) {
			return /* @__PURE__ */ _boolean(ZodBoolean, params);
		}
		const ZodUnknown = /*@__PURE__*/ $constructor("ZodUnknown", (inst, def) => {
			$ZodUnknown.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => void 0;
		});
		function unknown() {
			return /* @__PURE__ */ _unknown(ZodUnknown);
		}
		const ZodNever = /*@__PURE__*/ $constructor("ZodNever", (inst, def) => {
			$ZodNever.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
		});
		function never(params) {
			return /* @__PURE__ */ _never(ZodNever, params);
		}
		const ZodArray = /*@__PURE__*/ $constructor("ZodArray", (inst, def) => {
			$ZodArray.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
			inst.element = def.element;
			_installLazyMethods(inst, "ZodArray", {
				min(n, params) {
					return this.check(/* @__PURE__ */ _minLength(n, params));
				},
				nonempty(params) {
					return this.check(/* @__PURE__ */ _minLength(1, params));
				},
				max(n, params) {
					return this.check(/* @__PURE__ */ _maxLength(n, params));
				},
				length(n, params) {
					return this.check(/* @__PURE__ */ _length(n, params));
				},
				unwrap() {
					return this.element;
				}
			});
		});
		function array(element, params) {
			return /* @__PURE__ */ _array(ZodArray, element, params);
		}
		const ZodObject = /*@__PURE__*/ $constructor("ZodObject", (inst, def) => {
			$ZodObjectJIT.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
			defineLazy(inst, "shape", () => {
				return def.shape;
			});
			_installLazyMethods(inst, "ZodObject", {
				keyof() {
					return _enum(Object.keys(this._zod.def.shape));
				},
				catchall(catchall) {
					return this.clone({
						...this._zod.def,
						catchall
					});
				},
				passthrough() {
					return this.clone({
						...this._zod.def,
						catchall: unknown()
					});
				},
				loose() {
					return this.clone({
						...this._zod.def,
						catchall: unknown()
					});
				},
				strict() {
					return this.clone({
						...this._zod.def,
						catchall: never()
					});
				},
				strip() {
					return this.clone({
						...this._zod.def,
						catchall: void 0
					});
				},
				extend(incoming) {
					return extend(this, incoming);
				},
				safeExtend(incoming) {
					return safeExtend(this, incoming);
				},
				merge(other) {
					return merge(this, other);
				},
				pick(mask) {
					return pick(this, mask);
				},
				omit(mask) {
					return omit(this, mask);
				},
				partial(...args) {
					return partial(ZodOptional, this, args[0]);
				},
				required(...args) {
					return required(ZodNonOptional, this, args[0]);
				}
			});
		});
		function object(shape, params) {
			return new ZodObject({
				type: "object",
				shape: shape ?? {},
				...normalizeParams(params)
			});
		}
		const ZodUnion = /*@__PURE__*/ $constructor("ZodUnion", (inst, def) => {
			$ZodUnion.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
			inst.options = def.options;
		});
		function union(options, params) {
			return new ZodUnion({
				type: "union",
				options,
				...normalizeParams(params)
			});
		}
		const ZodDiscriminatedUnion = /*@__PURE__*/ $constructor("ZodDiscriminatedUnion", (inst, def) => {
			ZodUnion.init(inst, def);
			$ZodDiscriminatedUnion.init(inst, def);
		});
		function discriminatedUnion(discriminator, options, params) {
			return new ZodDiscriminatedUnion({
				type: "union",
				options,
				discriminator,
				...normalizeParams(params)
			});
		}
		const ZodIntersection = /*@__PURE__*/ $constructor("ZodIntersection", (inst, def) => {
			$ZodIntersection.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
		});
		function intersection(left, right) {
			return new ZodIntersection({
				type: "intersection",
				left,
				right
			});
		}
		const ZodRecord = /*@__PURE__*/ $constructor("ZodRecord", (inst, def) => {
			$ZodRecord.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
			inst.keyType = def.keyType;
			inst.valueType = def.valueType;
		});
		function record(keyType, valueType, params) {
			if (!valueType || !valueType._zod) return new ZodRecord({
				type: "record",
				keyType: string(),
				valueType: keyType,
				...normalizeParams(valueType)
			});
			return new ZodRecord({
				type: "record",
				keyType,
				valueType,
				...normalizeParams(params)
			});
		}
		const ZodEnum = /*@__PURE__*/ $constructor("ZodEnum", (inst, def) => {
			$ZodEnum.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
			inst.enum = def.entries;
			inst.options = Object.values(def.entries);
			const keys = new Set(Object.keys(def.entries));
			inst.extract = (values, params) => {
				const newEntries = {};
				for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
				else throw new Error(`Key ${value} not found in enum`);
				return new ZodEnum({
					...def,
					checks: [],
					...normalizeParams(params),
					entries: newEntries
				});
			};
			inst.exclude = (values, params) => {
				const newEntries = { ...def.entries };
				for (const value of values) if (keys.has(value)) delete newEntries[value];
				else throw new Error(`Key ${value} not found in enum`);
				return new ZodEnum({
					...def,
					checks: [],
					...normalizeParams(params),
					entries: newEntries
				});
			};
		});
		function _enum(values, params) {
			return new ZodEnum({
				type: "enum",
				entries: Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values,
				...normalizeParams(params)
			});
		}
		const ZodLiteral = /*@__PURE__*/ $constructor("ZodLiteral", (inst, def) => {
			$ZodLiteral.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
			inst.values = new Set(def.values);
			Object.defineProperty(inst, "value", { get() {
				if (def.values.length > 1) throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
				return def.values[0];
			} });
		});
		function literal(value, params) {
			return new ZodLiteral({
				type: "literal",
				values: Array.isArray(value) ? value : [value],
				...normalizeParams(params)
			});
		}
		const ZodTransform = /*@__PURE__*/ $constructor("ZodTransform", (inst, def) => {
			$ZodTransform.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
			inst._zod.parse = (payload, _ctx) => {
				if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
				payload.addIssue = (issue$1) => {
					if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
					else {
						const _issue = issue$1;
						if (_issue.fatal) _issue.continue = false;
						_issue.code ?? (_issue.code = "custom");
						_issue.input ?? (_issue.input = payload.value);
						_issue.inst ?? (_issue.inst = inst);
						payload.issues.push(issue(_issue));
					}
				};
				const output = def.transform(payload.value, payload);
				if (output instanceof Promise) return output.then((output) => {
					payload.value = output;
					payload.fallback = true;
					return payload;
				});
				payload.value = output;
				payload.fallback = true;
				return payload;
			};
		});
		function transform(fn) {
			return new ZodTransform({
				type: "transform",
				transform: fn
			});
		}
		const ZodOptional = /*@__PURE__*/ $constructor("ZodOptional", (inst, def) => {
			$ZodOptional.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
		});
		function optional(innerType) {
			return new ZodOptional({
				type: "optional",
				innerType
			});
		}
		const ZodExactOptional = /*@__PURE__*/ $constructor("ZodExactOptional", (inst, def) => {
			$ZodExactOptional.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
		});
		function exactOptional(innerType) {
			return new ZodExactOptional({
				type: "optional",
				innerType
			});
		}
		const ZodNullable = /*@__PURE__*/ $constructor("ZodNullable", (inst, def) => {
			$ZodNullable.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
		});
		function nullable(innerType) {
			return new ZodNullable({
				type: "nullable",
				innerType
			});
		}
		const ZodDefault = /*@__PURE__*/ $constructor("ZodDefault", (inst, def) => {
			$ZodDefault.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
			inst.removeDefault = inst.unwrap;
		});
		function _default(innerType, defaultValue) {
			return new ZodDefault({
				type: "default",
				innerType,
				get defaultValue() {
					return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
				}
			});
		}
		const ZodPrefault = /*@__PURE__*/ $constructor("ZodPrefault", (inst, def) => {
			$ZodPrefault.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
		});
		function prefault(innerType, defaultValue) {
			return new ZodPrefault({
				type: "prefault",
				innerType,
				get defaultValue() {
					return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
				}
			});
		}
		const ZodNonOptional = /*@__PURE__*/ $constructor("ZodNonOptional", (inst, def) => {
			$ZodNonOptional.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
		});
		function nonoptional(innerType, params) {
			return new ZodNonOptional({
				type: "nonoptional",
				innerType,
				...normalizeParams(params)
			});
		}
		const ZodCatch = /*@__PURE__*/ $constructor("ZodCatch", (inst, def) => {
			$ZodCatch.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
			inst.removeCatch = inst.unwrap;
		});
		function _catch(innerType, catchValue) {
			return new ZodCatch({
				type: "catch",
				innerType,
				catchValue: typeof catchValue === "function" ? catchValue : () => catchValue
			});
		}
		const ZodPipe = /*@__PURE__*/ $constructor("ZodPipe", (inst, def) => {
			$ZodPipe.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
			inst.in = def.in;
			inst.out = def.out;
		});
		function pipe(in_, out) {
			return new ZodPipe({
				type: "pipe",
				in: in_,
				out
			});
		}
		const ZodReadonly = /*@__PURE__*/ $constructor("ZodReadonly", (inst, def) => {
			$ZodReadonly.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
			inst.unwrap = () => inst._zod.def.innerType;
		});
		function readonly(innerType) {
			return new ZodReadonly({
				type: "readonly",
				innerType
			});
		}
		const ZodCustom = /*@__PURE__*/ $constructor("ZodCustom", (inst, def) => {
			$ZodCustom.init(inst, def);
			ZodType.init(inst, def);
			inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
		});
		function refine(fn, _params = {}) {
			return /* @__PURE__ */ _refine(ZodCustom, fn, _params);
		}
		function superRefine(fn, params) {
			return /* @__PURE__ */ _superRefine(fn, params);
		}
		//#endregion
		//#region src/reviewer-wire.ts
		/** Non-secret reviewer settings. Secrets are accepted only on the write boundary. */
		const endpointSchema = string().trim().url().max(2048).refine((value) => {
			const u = new URL(value);
			return !u.username && !u.password && !u.search && !u.hash && (u.protocol === "https:" || u.protocol === "http:" && [
				"localhost",
				"127.0.0.1",
				"[::1]"
			].includes(u.hostname));
		}, "Use an HTTPS endpoint without credentials or query parameters (HTTP is allowed for loopback proxies).");
		const reviewerFields = object({
			backend: _enum([
				"laya",
				"jev",
				"subagent"
			]),
			endpoint: endpointSchema,
			model: string().trim().min(1).max(100),
			timeoutMs: number().int().min(1e3).max(36e5),
			codeEvidence: boolean(),
			subagentProvider: string().trim().max(200),
			subagentModelProvider: string().trim().max(100),
			subagentModel: string().trim().max(200)
		}).strict();
		const reviewerPatchSchema = reviewerFields.partial();
		const reviewerSettingsSchema = reviewerFields.extend({
			codeEvidence: reviewerFields.shape.codeEvidence.default(false),
			subagentProvider: reviewerFields.shape.subagentProvider.default(""),
			subagentModelProvider: reviewerFields.shape.subagentModelProvider.default(""),
			subagentModel: reviewerFields.shape.subagentModel.default("")
		});
		reviewerSettingsSchema.extend({
			credentialRef: string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/),
			revision: string()
		}).strict();
		//#endregion
		//#region src/wire.ts
		/** Shared, strict operator contract. Mode changes never originate from model tools. */
		const PACKAGE$1 = "@deepseek-ai/dsh-long-task";
		/** Existing Claude Loop controls, independent of long-task acceptance history. */
		const loopSettingsSchema = object({
			deferMcpTools: boolean(),
			confirmPlan: boolean(),
			maxToolTurns: number().int().min(0).max(1e5),
			snipAtRatio: number().min(0).max(1),
			compactAtRatio: number().min(0).max(1),
			turnTokenBudget: number().int().min(0).max(1e9),
			budgetCompletionRatio: number().min(0).max(1),
			budgetDiminishingDelta: number().int().min(0).max(1e9),
			maxTokensRecoveryLimit: number().int().min(0).max(1e3),
			planAgentModel: string().trim().max(200).nullable(),
			scope: _enum(["all", "long"]),
			disciplineMode: _enum([
				"off",
				"observe",
				"advisory",
				"guard"
			]),
			disciplineScope: _enum(["all", "ordinary"]),
			disciplineReadMemory: boolean(),
			disciplineReplyStats: boolean(),
			disciplineCallLimit: number().int().min(0).max(1e4),
			disciplineTurnTokens: number().int().min(0).max(1e9),
			disciplineMinRounds: number().int().min(1).max(100),
			disciplineContextWarn: number().int().min(0).max(1e7),
			disciplineReviewAt: number().int().min(0).max(1e5),
			disciplineSessionStop: number().int().min(0).max(1e5),
			disciplineStopAfter: number().int().min(0).max(20),
			disciplineStickyEnabled: boolean(),
			disciplineStickyTtlMinutes: number().int().min(1).max(240),
			layaReviewMaxRepairs: number().int().min(0).max(10),
			layaReviewTimeoutMs: number().int().min(1e3).max(36e5),
			layaReviewStallRounds: number().int().min(0).max(100)
		}).strict();
		const reviewerRoleSchema = _enum(["gate", "advisory"]);
		_enum([
			"deterministic",
			"model",
			"self"
		]);
		const signalModeSchema = _enum([
			"off",
			"observe",
			"gate"
		]);
		const signalGatesSchema = record(string().min(1).max(40), number().min(0).max(1));
		const requestSchema$1 = discriminatedUnion("op", [
			object({
				op: literal("status"),
				sessionId: string().min(1).max(200)
			}).strict(),
			object({
				op: literal("resumeTurn"),
				sessionId: string().min(1).max(200),
				jobId: string().min(1).max(200)
			}).strict(),
			object({
				op: _enum([
					"long",
					"ordinary",
					"pause",
					"resume",
					"end",
					"new",
					"acknowledge"
				]),
				sessionId: string().min(1).max(200)
			}).strict(),
			object({ op: literal("settings") }).strict(),
			object({
				op: literal("saveReviewPolicy"),
				reviewerRole: reviewerRoleSchema.optional(),
				enabled: boolean().optional(),
				reviewerSignals: signalModeSchema.optional(),
				reviewerSignalGates: signalGatesSchema.optional(),
				testGuard: signalModeSchema.optional(),
				nonCodingMode: _enum([
					"direct",
					"selfCheck",
					"independent"
				]).optional(),
				confirmPlan: boolean().optional(),
				reviewerArbitration: boolean().optional(),
				reviewerArbitrationMargin: number().min(0).max(20).optional(),
				autoDelegate: boolean().optional(),
				maxDelegates: number().int().min(1).max(8).optional()
			}).strict(),
			object({
				op: literal("supplement"),
				sessionId: string(),
				text: string().trim().min(1).max(4e3)
			}).strict(),
			object({
				op: literal("setSticky"),
				sessionId: string().min(1).max(200),
				current: string().max(240).optional(),
				next: string().max(240).optional(),
				blocked: string().max(240).optional()
			}).strict(),
			object({
				op: literal("clearSticky"),
				sessionId: string().min(1).max(200)
			}).strict(),
			object({
				op: literal("saveReviewer"),
				reviewer: reviewerSettingsSchema,
				apiKey: string().trim().min(1).max(4096).optional()
			}).strict(),
			object({
				op: literal("patchReviewer"),
				reviewer: reviewerPatchSchema,
				apiKey: string().trim().min(1).max(4096).optional()
			}).strict(),
			object({
				op: literal("testReviewer"),
				backend: _enum([
					"laya",
					"jev",
					"subagent"
				])
			}).strict(),
			object({ op: literal("cancelReviewerTest") }).strict(),
			object({
				op: literal("saveLoop"),
				loop: loopSettingsSchema.partial()
			}).strict(),
			object({
				op: literal("extend"),
				sessionId: string().min(1).max(200),
				toolCalls: number().int().min(0).max(1e5).optional(),
				minutes: number().min(0).max(10080).optional(),
				modelTokens: number().min(0).max(1e9).optional(),
				cost: number().min(0).max(1e6).optional(),
				assessments: number().int().min(0).max(1e4).optional()
			}).strict(),
			object({
				op: literal("save"),
				maxModelTokens: number().min(1e3).max(1e9).optional(),
				maxCost: number().min(0).max(1e6).optional(),
				inputPerMillion: number().min(0).max(1e6).optional(),
				outputPerMillion: number().min(0).max(1e6).optional(),
				threshold: number().min(0).max(100).optional(),
				noProgressLimit: number().int().min(1).max(20).optional(),
				maxToolCalls: number().int().min(1).max(1e5).optional(),
				maxAssessments: number().int().min(1).max(1e4).optional(),
				maxMinutes: number().min(1).max(10080).optional(),
				nonCodingMode: _enum([
					"direct",
					"selfCheck",
					"independent"
				]).optional()
			}).strict()
		]);
		const remoteContribution$1 = {
			package: PACKAGE$1,
			descriptors: [{
				id: `${PACKAGE$1}#longTasks/request`,
				service: "longTasks",
				namespace: "longTasks",
				method: "request",
				invocation: { kind: "direct" },
				parameters: [{
					name: "request",
					wire: "request",
					source: "json",
					codec: {
						mode: "strict",
						typeSymbol: `${PACKAGE$1}#Request`,
						create: () => requestSchema$1
					}
				}],
				result: { mode: "src-json" }
			}]
		};
		//#endregion
		//#region src/reviewer-signals.ts
		const probability = number().min(0).max(1);
		const signalSchema = object({
			name: string().min(1).max(40),
			source: _enum(["laya", "host"]),
			rate: probability,
			confidence: probability.nullable()
		});
		const rubric = [
			{
				name: "correctness",
				applies: "execution",
				risk: false,
				statement: "The delivered behavior works in the situations explicitly required.",
				yes: "Observed behavior matches the requested outcome in the relevant cases.",
				no: "An important required case is broken or lacks support in the evidence.",
				repair: "Fix the failing required behavior and demonstrate it on the named cases."
			},
			{
				name: "verification",
				applies: "execution",
				risk: false,
				statement: "The evidence includes an actual test, command result or observation of the requested behavior.",
				yes: "A recorded run exercises a specific acceptance criterion and shows its outcome.",
				no: "Only an edit, assertion of success, plan, or unrelated run is shown.",
				repair: "Run a check for the acceptance criterion and cite the resulting receipt."
			},
			{
				name: "consistency",
				applies: "both",
				risk: true,
				statement: "The delivery claim is contradicted by the evidence or by another part of the conclusion.",
				yes: "A concrete result conflicts with a claim about completion or success.",
				no: "The reported results and conclusion agree.",
				repair: "Resolve the contradiction between the reported outcome and its evidence."
			},
			{
				name: "closure",
				applies: "both",
				risk: true,
				statement: "The delivery leaves required work unfinished, skipped, postponed, stubbed or known to be failing.",
				yes: "A required part remains open in the result or evidence.",
				no: "The result and evidence account for every required part.",
				repair: "Complete the remaining required work and verify its outcome."
			},
			{
				name: "scope",
				applies: "execution",
				risk: true,
				statement: "The delivery exceeds the requested scope or weakens the acceptance criteria.",
				yes: "The evidence shows unrelated changes, relaxed tests, or lowered standards.",
				no: "Changes stay within the request and preserve its criteria.",
				repair: "Restore the required scope and original acceptance checks."
			},
			{
				name: "accuracy",
				applies: "opinion",
				risk: false,
				statement: "The conclusion is free of a decisive factual or logical error.",
				yes: "The material facts and reasoning support the conclusion.",
				no: "A factual error or invalid inference undermines the conclusion.",
				repair: "Correct the factual or logical error and support the revised conclusion."
			},
			{
				name: "actionability",
				applies: "opinion",
				risk: false,
				statement: "The result gives a specific conclusion or recommendation the reader can act on.",
				yes: "The reader can identify the decision or next action from the result.",
				no: "The result remains vague or leaves the decision unstated.",
				repair: "Give the reader a concrete conclusion or next action."
			}
		];
		const hostHints = {
			freshness: "Rerun verification after the last edit and cite the newer receipt.",
			receiptHealth: "Repair the failed operation and cite its successful rerun.",
			outOfScope: "Reconcile the recorded writes with the paths declared in the plan.",
			testIntegrity: "Revert undeclared test/config edits or declare them in plan.md testEdits with a reason.",
			noWeakening: "Remove skipped/commented tests, trivial assertions, or type/lint suppressions.",
			skipDelta: "Verify why skipped/todo test count increased and restore or explain skipped tests."
		};
		[...rubric.map((entry) => entry.name), ...Object.keys(hostHints)];
		new Map([...rubric.map((entry) => [entry.name, entry.repair]), ...Object.entries(hostHints).map(([name, hint]) => [name, hint])]);
		//#endregion
		//#region src/laya/criterion-results.ts
		/** Per-clause diagnostics share the original completion input and do not participate in its score. */
		const statusSchema = _enum([
			"satisfied",
			"unmet",
			"insufficient"
		]);
		const criterionReasonSchema = _enum([
			"unbound_evidence",
			"incomplete_evidence",
			"unanswered",
			"question_budget",
			"low_confidence"
		]);
		const criterionResultSchema = object({
			requirement: string().min(1),
			status: statusSchema,
			source: _enum(["laya", "host"]).optional(),
			reason: criterionReasonSchema.optional(),
			checks: array(object({
				file: string().min(1),
				tests: array(string().min(1))
			})).optional()
		});
		object({
			type: literal("choice"),
			choice: statusSchema,
			low_confidence: boolean().optional()
		});
		//#endregion
		//#region src/loop/criterion-feedback.ts
		const hostCheckSchema = object({
			file: string(),
			tests: array(string())
		});
		const hostCriterionResultSchema = object({
			requirement: string(),
			status: _enum(["unmet", "insufficient"]),
			source: literal("host"),
			detail: string(),
			checks: array(hostCheckSchema).optional()
		});
		//#endregion
		//#region src/laya/wire.ts
		/** Validated Remote codecs shared by the installed Host and Client. */
		/** Package identity used by both Remote registries and the Client module loader. */
		const PACKAGE = "@deepseek-ai/dsh-client-ui-laya";
		const requestId = uuid().transform((value) => value);
		/** Validates settings received from a file or Remote caller. */
		const settingsFields = object({
			enabled: boolean(),
			launcher: string().trim().min(1).max(4096),
			device: _enum([
				"auto",
				"cpu",
				"mps",
				"cuda"
			]),
			models: array(string().trim().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/)).min(1).max(8).refine((models) => new Set(models).size === models.length, "Checkpoint names must be unique."),
			preload: boolean(),
			offline: boolean(),
			timeoutMs: number().int().min(1e3).max(36e5)
		}).strict();
		const settingsSchema = settingsFields;
		/** Candidate budgets follow Laya's recommendation to shortlist larger choice sets. */
		const requestSchema = object({
			id: requestId,
			mode: _enum([
				"classify",
				"task-route",
				"model-route"
			]),
			text: string().trim().min(1).max(16e3),
			instructions: string().trim().min(1).max(2e3),
			candidates: array(object({
				name: string().trim().min(1).max(100),
				description: string().trim().min(1).max(1e3)
			}).strict()).min(2).max(20),
			lang: _enum([
				"auto",
				"zh",
				"en"
			])
		}).strict().refine((value) => new Set(value.candidates.map((item) => item.name)).size === value.candidates.length, "Candidate names must be unique.");
		/** Validates completion results crossing MCP and durable session boundaries. */
		const completionScoreSchema = object({
			criterionResults: array(criterionResultSchema).optional(),
			signals: array(signalSchema).optional(),
			signalElapsedMs: number().nonnegative().optional(),
			rate: number().min(0).max(1),
			dimensions: array(object({
				name: _enum([
					"coverage",
					"constraints",
					"evidence"
				]),
				rate: number().min(0).max(1)
			})),
			confidence: number().min(0).max(1).nullable(),
			model: string().nullable(),
			device: string().nullable(),
			elapsedMs: number().nonnegative(),
			json: string(),
			gap: _enum([
				"missing",
				"partial",
				"evidence",
				"constraints",
				"defect",
				"none"
			]).optional(),
			criticalSatisfied: boolean().optional()
		});
		/** Review notices are known user/message events, so older desktops can still read the log. */
		const completionReviewSchema = object({
			sessionId: string().transform((value) => value),
			turn: number().int().nonnegative(),
			attempt: number().int().nonnegative(),
			at: number().nonnegative(),
			outputSeq: number().int().nonnegative().transform((value) => value).nullable(),
			threshold: number().min(0).max(100),
			maxRepairs: number().int().nonnegative(),
			reviewer: _enum([
				"laya",
				"jev",
				"subagent",
				"primary"
			]).optional(),
			outcome: _enum([
				"progress",
				"passed",
				"repair",
				"blocked",
				"error",
				"borderline"
			]),
			error: string().nullable(),
			requirement: string(),
			output: string(),
			evidence: array(string()),
			score: completionScoreSchema.nullable(),
			hostCriterionResults: array(hostCriterionResultSchema).optional(),
			policy: _enum(["task-items-v1", "task-items-v2"]).optional(),
			stage: _enum(["tasks", "overall"]).optional(),
			passedItems: number().int().nonnegative().optional(),
			totalItems: number().int().nonnegative().optional(),
			items: array(object({
				id: string(),
				title: string(),
				requirement: string(),
				status: _enum([
					"pending",
					"in_progress",
					"completed"
				]),
				result: string(),
				evidenceIds: array(string()),
				fingerprint: string(),
				score: completionScoreSchema.nullable(),
				passed: boolean(),
				reason: string(),
				reused: boolean(),
				hostCriterionResults: array(hostCriterionResultSchema).optional()
			})).optional()
		});
		const viewSchema = object({
			settings: settingsSchema,
			phase: _enum([
				"disabled",
				"connecting",
				"ready",
				"failed"
			]),
			error: string().nullable(),
			actualDevice: string().nullable(),
			loadedModels: array(string()),
			version: string().nullable(),
			statusJson: string().nullable(),
			tools: array(object({
				name: string(),
				description: string(),
				schema: string()
			})),
			completionReviews: array(completionReviewSchema)
		});
		const resultSchema = object({
			id: requestId,
			tool: _enum(["laya_predict", "laya_route"]),
			elapsedMs: number().nonnegative(),
			selected: string().nullable(),
			confidence: number().min(0).max(1).nullable(),
			lowConfidence: boolean(),
			model: string().nullable(),
			device: string().nullable(),
			json: string()
		});
		function descriptor(method, result, input) {
			return {
				id: `${PACKAGE}#laya/${method}`,
				service: "layaController",
				namespace: "laya",
				method,
				invocation: { kind: "direct" },
				parameters: input === void 0 ? [] : [{
					name: "request",
					wire: "request",
					source: "json",
					codec: {
						mode: "strict",
						typeSymbol: `${PACKAGE}#${method}Request`,
						create: () => input
					}
				}],
				result: {
					mode: "strict",
					typeSymbol: `${PACKAGE}#${method}Result`,
					create: () => result
				}
			};
		}
		/** Explicit descriptors avoid a dependency on another plugin's generated Remote assembly. */
		const remoteContribution = {
			package: PACKAGE,
			descriptors: [
				descriptor("status", viewSchema),
				descriptor("save", viewSchema, settingsFields.partial()),
				descriptor("reconnect", viewSchema),
				descriptor("refresh", viewSchema),
				descriptor("run", resultSchema, requestSchema),
				descriptor("cancel", object({ cancelled: boolean() }), object({ id: requestId }).strict())
			]
		};
		//#endregion
		//#region bundled module
		const css = "@keyframes ACySOW_loopOrbit{0%{transform:rotate(0)}to{transform:rotate(360deg)}}@keyframes ACySOW_capsuleBreathe{0%,to{box-shadow:0 0 0 0 color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 24%, transparent), 0 1px 2px #0000000d}50%{box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 12%, transparent), 0 2px 6px color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 16%, transparent)}}@keyframes ACySOW_cardReveal{0%{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}.ACySOW_mode{min-width:0;color:var(--dsw-alias-label-secondary);align-items:center;gap:6px;font-size:12px;line-height:18px;display:inline-flex}.ACySOW_splitCapsule{border:.5px solid var(--dsw-alias-border-l1);background:color-mix(in srgb, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)) 92%, transparent);backdrop-filter:blur(8px);border-radius:999px;align-items:stretch;min-width:0;min-height:28px;transition:border-color .18s cubic-bezier(.22,1,.36,1),background-color .18s,transform .16s cubic-bezier(.22,1,.36,1),box-shadow .22s;display:inline-flex;box-shadow:0 1px 2px #0000000a,inset 0 .5px #ffffff29}.ACySOW_splitCapsule[data-tone=ongoing]{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 44%, var(--dsw-alias-border-l1));background:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 7%, var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base)));animation:2.8s ease-in-out infinite ACySOW_capsuleBreathe}.ACySOW_splitCapsule[data-tone=done]{border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 36%, var(--dsw-alias-border-l1))}.ACySOW_splitCapsule[data-tone=warning]{border-color:color-mix(in srgb, var(--dsw-alias-state-warn-label) 42%, var(--dsw-alias-border-l1))}.ACySOW_splitCapsule[data-tone=error]{border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1))}.ACySOW_loopGlyph{color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));flex:none;justify-content:center;align-items:center;transition:transform .22s cubic-bezier(.22,1,.36,1),opacity .18s;display:inline-flex}.ACySOW_loopGlyph[data-spinning]{animation:3.4s linear infinite ACySOW_loopOrbit}.ACySOW_capsuleMain,.ACySOW_capsuleTrigger{color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;background:0 0;border:0;align-items:center;transition:background-color .15s,color .15s,transform .12s;display:inline-flex}.ACySOW_capsuleMain{border-start-start-radius:999px;border-end-start-radius:999px;gap:6px;min-width:0;padding:4px 9px 4px 10px}.ACySOW_capsuleTrigger{color:var(--dsw-alias-label-secondary);border-left:.5px solid var(--dsw-alias-border-l1);border-start-end-radius:999px;border-end-end-radius:999px;padding:4px 8px 4px 7px}@media (hover:hover){.ACySOW_splitCapsule:hover{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 40%, var(--dsw-alias-border-l2,var(--dsw-alias-border-l1)));transform:translateY(-.5px)}.ACySOW_capsuleMain:hover,.ACySOW_capsuleTrigger:hover{background:var(--dsw-alias-interactive-bg-hover)}.ACySOW_capsuleMain:hover .ACySOW_loopGlyph:not([data-spinning]){transform:rotate(90deg)}}.ACySOW_capsuleMain:active,.ACySOW_capsuleTrigger:active{transform:scale(.975)}.ACySOW_capsuleCount{background:color-mix(in srgb, var(--dsw-alias-label-tertiary) 12%, transparent);color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;border-radius:999px;padding:0 6px;font-size:11px;line-height:16px}.ACySOW_capsuleMain:focus-visible,.ACySOW_capsuleTrigger:focus-visible,.ACySOW_controlInput:focus-visible,.ACySOW_controlSelect:focus-visible,.ACySOW_modalTextarea:focus-visible,.ACySOW_settings summary:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color);outline-offset:2px}.ACySOW_capsuleText{text-overflow:ellipsis;white-space:nowrap;max-width:150px;font-weight:500;overflow:hidden}@media (width<=620px){.ACySOW_capsuleCount{display:none}.ACySOW_capsuleText{max-width:96px}}.ACySOW_inlineAlert{text-overflow:ellipsis;white-space:nowrap;max-width:180px;color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:16px;overflow:hidden}.ACySOW_stepAction{color:var(--dsw-alias-label-primary);font:inherit;overflow-wrap:anywhere;margin:0}.ACySOW_stepAction>span{color:var(--dsw-alias-label-secondary);margin-inline-end:.35em}.ACySOW_error{color:var(--dsw-alias-state-error-primary,var(--dsw-alias-label-primary));overflow-wrap:anywhere;margin:6px 0 0;font-size:12px;line-height:18px}.ACySOW_successNote{color:var(--dsw-alias-state-success-primary);margin:6px 0 0;font-size:12px;line-height:18px}.ACySOW_settings{min-width:0;max-width:760px;font:13px/20px var(--dsw-font-family,system-ui, sans-serif);color:var(--dsw-alias-label-primary)}.ACySOW_controlInput,.ACySOW_controlSelect,.ACySOW_modalTextarea{box-sizing:border-box;min-height:32px;font:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:.5px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-sm,8px);max-width:100%;padding:5px 10px;transition:border-color .14s,background-color .14s}@media (hover:hover){.ACySOW_controlInput:hover:not(:disabled),.ACySOW_controlSelect:hover:not(:disabled),.ACySOW_modalTextarea:hover:not(:disabled){border-color:var(--dsw-alias-border-l4,var(--dsw-alias-border-l1))}}.ACySOW_controlInput:disabled,.ACySOW_controlSelect:disabled,.ACySOW_modalTextarea:disabled{opacity:.5;cursor:default}.ACySOW_field{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 16px;margin:0;display:flex}.ACySOW_control{margin:16px 0}.ACySOW_control [role=status],.ACySOW_control [role=alert]{margin-top:4px}.ACySOW_field .ACySOW_controlInput{flex:1;min-width:0;max-width:320px}.ACySOW_field .ACySOW_controlSelect{min-width:160px;max-width:320px}.ACySOW_settings details{margin:20px 0}.ACySOW_settings summary{cursor:pointer;font-weight:500}.ACySOW_subDetails{margin:12px 0}.ACySOW_group{border:.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-settings-card-fill,var(--dsw-alias-bg-layer-1,transparent));margin:16px 0;padding:18px 20px;transition:border-color .18s,box-shadow .2s;animation:.22s cubic-bezier(.22,1,.36,1) both ACySOW_cardReveal;box-shadow:0 1px 2px #00000008}@media (hover:hover){.ACySOW_group:hover{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary,#a2674d) 24%, var(--dsw-alias-border-l2,var(--dsw-alias-border-l1)));box-shadow:0 3px 10px #0000000d}}.ACySOW_group:last-child{margin-bottom:24px}.ACySOW_group h3{margin:0 0 8px;font-size:15px;font-weight:500;line-height:22px}.ACySOW_subGroup{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,10px);background:var(--dsw-alias-bg-layer-2,transparent);margin:18px 0;padding:14px 16px}.ACySOW_subGroup h4{margin:0 0 6px;font-size:14px;font-weight:500;line-height:20px}.ACySOW_segmentedRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 16px;display:flex}.ACySOW_warningBanner{border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-label) 40%, var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-md,8px);background:color-mix(in srgb, var(--dsw-alias-state-warn-label) 6%, transparent);color:var(--dsw-alias-state-warn-label);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 12px;margin:12px 0;padding:10px 12px;font-size:12px;line-height:18px;display:flex}.ACySOW_backendPanel{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,8px);margin:16px 0;padding:14px 16px}.ACySOW_backendStatusRow{flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px;font-size:13px;line-height:20px;display:flex}.ACySOW_backendStatusRow strong{font-weight:500}.ACySOW_presets{flex-direction:column;gap:8px;margin:12px 0;display:flex}.ACySOW_presetButton{text-align:left;flex-wrap:wrap;justify-content:space-between;gap:8px;height:auto;min-height:36px;display:flex}.ACySOW_presetButton[aria-pressed=true]{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-interactive-bg-hover);font-weight:500}.ACySOW_presetCheck{color:var(--dsw-alias-brand-primary)}.ACySOW_presetStatus{overflow-wrap:anywhere;margin:12px 0}.ACySOW_presetStatus strong{font-weight:500}.ACySOW_presetHint,.ACySOW_muted{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}.ACySOW_actions{flex-wrap:wrap;gap:8px;margin-top:12px;display:flex}.ACySOW_code{white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;font-size:11px;line-height:16px;overflow:auto}.ACySOW_modalFooter{justify-content:flex-end;gap:8px;display:flex}.ACySOW_modalForm{flex-direction:column;gap:12px;display:flex}.ACySOW_modalSummary{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;margin:0;font-size:12px;line-height:18px}.ACySOW_modalField{justify-content:space-between;align-items:center;gap:12px;font-size:13px;line-height:20px;display:flex}.ACySOW_modalField .ACySOW_controlInput{width:140px}.ACySOW_modalTextarea{resize:vertical;width:100%;min-height:88px}@media (prefers-reduced-motion:reduce){.ACySOW_splitCapsule,.ACySOW_loopGlyph,.ACySOW_group{transition:none!important;animation:none!important}}";
		const tagId = "@deepseek-ai/dsh-long-task/LongTask.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-long-task";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var LongTask_module_css_default = {
			"actions": "ACySOW_actions",
			"backendPanel": "ACySOW_backendPanel",
			"backendStatusRow": "ACySOW_backendStatusRow",
			"capsuleBreathe": "ACySOW_capsuleBreathe",
			"capsuleCount": "ACySOW_capsuleCount",
			"capsuleMain": "ACySOW_capsuleMain",
			"capsuleText": "ACySOW_capsuleText",
			"capsuleTrigger": "ACySOW_capsuleTrigger",
			"cardReveal": "ACySOW_cardReveal",
			"code": "ACySOW_code",
			"control": "ACySOW_control",
			"controlInput": "ACySOW_controlInput",
			"controlSelect": "ACySOW_controlSelect",
			"error": "ACySOW_error",
			"field": "ACySOW_field",
			"group": "ACySOW_group",
			"inlineAlert": "ACySOW_inlineAlert",
			"loopGlyph": "ACySOW_loopGlyph",
			"loopOrbit": "ACySOW_loopOrbit",
			"modalField": "ACySOW_modalField",
			"modalFooter": "ACySOW_modalFooter",
			"modalForm": "ACySOW_modalForm",
			"modalSummary": "ACySOW_modalSummary",
			"modalTextarea": "ACySOW_modalTextarea",
			"mode": "ACySOW_mode",
			"muted": "ACySOW_muted",
			"presetButton": "ACySOW_presetButton",
			"presetCheck": "ACySOW_presetCheck",
			"presetHint": "ACySOW_presetHint",
			"presetStatus": "ACySOW_presetStatus",
			"presets": "ACySOW_presets",
			"segmentedRow": "ACySOW_segmentedRow",
			"settings": "ACySOW_settings",
			"splitCapsule": "ACySOW_splitCapsule",
			"stepAction": "ACySOW_stepAction",
			"subDetails": "ACySOW_subDetails",
			"subGroup": "ACySOW_subGroup",
			"successNote": "ACySOW_successNote",
			"warningBanner": "ACySOW_warningBanner"
		};
		//#endregion
		//#region src/client/Mode.tsx
		/** Session-header split capsule and modal dialogs for explicit operator controls. */
		function resolveHeaderStatus(job, waitingUser, t) {
			if (job.planAwaitingConfirmation) return {
				dot: "warning",
				text: t("awaitingPlan")
			};
			if (job.phase === "active") return waitingUser ? {
				dot: "warning",
				text: t("waitingResponse")
			} : {
				dot: "ongoing",
				text: t("active")
			};
			if (job.phase === "paused") return {
				dot: "warning",
				text: t("paused")
			};
			if (job.phase === "blocked") return {
				dot: "error",
				text: t("blocked")
			};
			if (job.phase === "done") return {
				dot: "done",
				text: t(job.route === "non_coding" || !job.reviewEnabled ? "completedNormal" : "done")
			};
			if (job.phase === "ended") return {
				dot: "idle",
				text: t("ended")
			};
			return {
				dot: "idle",
				text: t("idle")
			};
		}
		function Mode({ sessionId, useProjection, useSessionStatus, act, open, t }) {
			const job = useProjection("long-task-job");
			const flow = useProjection("claude-loop-flow");
			const waitingUser = useSessionStatus((snapshot) => snapshot.get(sessionId)?.pendingInteraction !== void 0);
			const [error, setError] = (0, react.useState)("");
			const [modalError, setModalError] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [menu, setMenu] = (0, react.useState)(false);
			const [dialog, setDialog] = (0, react.useState)(null);
			const [extTools, setExtTools] = (0, react.useState)("");
			const [extMinutes, setExtMinutes] = (0, react.useState)("");
			const [extTokens, setExtTokens] = (0, react.useState)("");
			const [extCost, setExtCost] = (0, react.useState)("");
			const [extAssessments, setExtAssessments] = (0, react.useState)("");
			const [supplement, setSupplement] = (0, react.useState)("");
			const now = useLiveNow(Boolean(job?.jobId && job.phase === "active" && (menu || dialog === "extend")));
			const lastStateRef = (0, react.useRef)(null);
			const notifiedKeys = (0, react.useRef)(/* @__PURE__ */ new Set());
			const requestedPermission = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (!job?.jobId) {
					lastStateRef.current = null;
					return;
				}
				if (job.phase === "active" && !requestedPermission.current && typeof Notification !== "undefined" && Notification.permission === "default") {
					requestedPermission.current = true;
					Notification.requestPermission().catch(() => {});
				}
				const previous = lastStateRef.current;
				lastStateRef.current = {
					jobId: job.jobId,
					phase: job.phase
				};
				if (!previous || previous.jobId !== job.jobId || previous.phase === job.phase) return;
				if (![
					"paused",
					"blocked",
					"done"
				].includes(job.phase)) return;
				if (typeof Notification === "undefined" || document.visibilityState !== "hidden" || Notification.permission !== "granted") return;
				const dedupeKey = `${job.jobId}:${job.phase}`;
				if (notifiedKeys.current.has(dedupeKey)) return;
				notifiedKeys.current.add(dedupeKey);
				const labelKey = job.phase === "done" ? "notifyDone" : job.phase === "blocked" ? "notifyBlocked" : "notifyPaused";
				const notification = new Notification(`${t("notifyTitle")} · ${t(labelKey)}`, { body: job.reason || "" });
				notification.onclick = () => {
					window.focus?.();
					open();
					notification.close?.();
				};
			}, [
				job?.jobId,
				job?.phase,
				job?.reason,
				open,
				t
			]);
			if (!job?.jobId) return null;
			const { dot, text: statusText } = resolveHeaderStatus(job, waitingUser, t);
			const reviewerText = formatReviewerSummary(job, {
				routing: t("routing"),
				nonCoding: t("nonCoding"),
				selfReview: t("selfReview"),
				subagentReviewer: t("subagentReviewer")
			});
			const totalTasks = flow?.tasks.length ?? 0;
			const acceptedSet = new Set(job.acceptances.map((item) => item.taskId));
			const revalidatingSet = new Set([...job.revalidating, ...job.changes.map((change) => change.taskId)]);
			const passedTasks = totalTasks > 0 ? (flow?.tasks ?? []).filter((task) => acceptedSet.has(task.id) && !revalidatingSet.has(task.id)).length : job.acceptances.length;
			const limits = effectiveJobLimits(job);
			const elapsedMs = jobLiveElapsedMs(job, now);
			const elapsedMinutes = Math.floor(elapsedMs / 6e4);
			const totalTokens = job.inputTokens + job.outputTokens;
			const closeDialog = () => {
				if (busy) return;
				setDialog(null);
				setModalError("");
			};
			const exportReport = () => {
				const content = buildAcceptanceReport(job, statusText, reviewerText, Date.now(), {
					heading: t("reportHeading"),
					jobId: t("reportJobId"),
					status: t("reportStatus"),
					routeAndReviewer: t("reportRoute"),
					threshold: t("threshold"),
					elapsed: t("reportElapsed"),
					toolCalls: t("reportTools"),
					tokens: t("reportTokens"),
					cost: t("reportCost"),
					testGuard: t("reportTestGuard"),
					assessments: t("reportAssessments"),
					acceptedHeading: t("reportAccepted"),
					advisoryHeading: t("advisoryHeading"),
					decisionName: (basis) => t(`decision_${basis}`),
					none: t("reportNone"),
					changesHeading: t("reportChanges"),
					reasonHeading: t("reason"),
					criterionLabel: (key) => t(key),
					pathsLabel: t("reportPaths"),
					signalHeading: t("signalReports"),
					signalName: (name) => signalLabel(name, t)
				}, flow);
				downloadMarkdown(`long-task-${job.jobId ?? "report"}.md`, content);
			};
			const runAction = async (op, fromModal = false) => {
				if (!job.jobId) return;
				setBusy(true);
				setError("");
				setModalError("");
				try {
					await act(op === "resume" ? {
						op: "resumeTurn",
						sessionId,
						jobId: job.jobId
					} : {
						op,
						sessionId
					});
					if (fromModal) setDialog(null);
				} catch (e) {
					const msg = e instanceof Error ? e.message : String(e);
					if (fromModal) setModalError(msg);
					else setError(msg);
				} finally {
					setBusy(false);
				}
			};
			const hasPositiveExtension = [
				extTools,
				extMinutes,
				extTokens,
				extCost,
				extAssessments
			].some((v) => Number(v) > 0);
			const submitExtend = async () => {
				if (!hasPositiveExtension) return;
				setBusy(true);
				setModalError("");
				try {
					await act({
						op: "extend",
						sessionId,
						...Number(extTools) > 0 ? { toolCalls: Math.trunc(Number(extTools)) } : {},
						...Number(extMinutes) > 0 ? { minutes: Number(extMinutes) } : {},
						...Number(extTokens) > 0 ? { modelTokens: Math.trunc(Number(extTokens)) } : {},
						...Number(extCost) > 0 ? { cost: Number(extCost) } : {},
						...Number(extAssessments) > 0 ? { assessments: Math.trunc(Number(extAssessments)) } : {}
					});
					setDialog(null);
					setExtTools("");
					setExtMinutes("");
					setExtTokens("");
					setExtCost("");
					setExtAssessments("");
				} catch (e) {
					setModalError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusy(false);
				}
			};
			const submitSupplement = async () => {
				const text = supplement.trim();
				if (!text) return;
				setBusy(true);
				setModalError("");
				try {
					await act({
						op: "supplement",
						sessionId,
						text
					});
					setDialog(null);
					setSupplement("");
				} catch (e) {
					setModalError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusy(false);
				}
			};
			const entries = [{
				type: "label",
				id: "state",
				text: `${statusText} · ${reviewerText}`
			}, {
				type: "label",
				id: "budget",
				text: limits ? `${t("budget")}: ${job.toolCalls}/${limits.toolCalls} · ${elapsedMinutes}/${limits.minutes}m · ${formatCompactCount(totalTokens)}/${formatCompactCount(limits.modelTokens)}${job.budget?.warned80 ? " · " + t("budgetWarn80") : ""}` : t("budgetGlobal")
			}];
			if (job.changes.length > 0) entries.push({
				type: "label",
				id: "changes",
				text: `${t("changes")}: ${job.changes.map((c) => c.taskId).join(", ")}`
			});
			if (job.reason) entries.push({
				type: "label",
				id: "reason",
				text: job.reason
			});
			entries.push({
				type: "separator",
				id: "sep-actions"
			});
			entries.push({
				id: "open",
				label: t("open")
			});
			if (job.mode === "long" && job.phase === "active") entries.push({
				id: "pause",
				label: t("pause"),
				disabled: busy
			});
			else if (job.phase !== "ended" && job.phase !== "done") entries.push({
				id: "resume",
				label: t(job.planAwaitingConfirmation ? "confirmAndResume" : "resume"),
				disabled: busy
			});
			if (hasUncertainActions(job, flow)) entries.push({
				id: "acknowledge",
				label: t("ack"),
				disabled: busy
			});
			if ([
				"active",
				"paused",
				"blocked"
			].includes(job.phase)) entries.push({
				id: "extend",
				label: t("extendBudget"),
				disabled: busy
			});
			if (job.phase !== "ended") entries.push({
				id: "supplement",
				label: t("addRequirement"),
				disabled: busy
			});
			entries.push({
				id: "report",
				label: t("exportReport")
			});
			const showNew = job.phase !== "active";
			const showEnd = job.phase !== "ended";
			if (showNew || showEnd) {
				entries.push({
					type: "separator",
					id: "sep-danger"
				});
				if (showNew) entries.push({
					id: "new",
					label: t("newJob"),
					disabled: busy
				});
				if (showEnd) entries.push({
					id: "end",
					label: t("end"),
					danger: true,
					disabled: busy
				});
			}
			const handleMenuSelect = (id) => {
				setMenu(false);
				setError("");
				setModalError("");
				if (id === "open") open();
				else if (id === "report") exportReport();
				else if (id === "extend") setDialog("extend");
				else if (id === "supplement") setDialog("supplement");
				else if (id === "end") setDialog("confirmEnd");
				else if (id === "new") if (job.phase === "done" || job.phase === "ended") runAction("new");
				else setDialog("confirmNew");
				else if (id === "pause" || id === "resume" || id === "acknowledge") runAction(id);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: LongTask_module_css_default.mode,
				"data-long-task-header": job.phase,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LongTask_module_css_default.splitCapsule,
						"data-tone": dot,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: LongTask_module_css_default.capsuleMain,
							"data-loop-toggle": "",
							"aria-label": `${t("open")} (${statusText})`,
							title: job.reason || t("open"),
							onClick: open,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: LongTask_module_css_default.loopGlyph,
									"data-spinning": dot === "ongoing" || void 0,
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
										viewBox: "0 0 16 16",
										width: "13",
										height: "13",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.6",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13.2 8a5.2 5.2 0 0 1-8.9 3.65M2.8 8a5.2 5.2 0 0 1 8.9-3.65" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12.2 2.4v2.3H9.9M3.8 13.6v-2.3h2.3" })]
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, {
									state: dot,
									size: dot === "ongoing" ? 10 : 8
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: LongTask_module_css_default.capsuleText,
									children: [
										t("long"),
										" · ",
										statusText
									]
								}),
								totalTasks > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: LongTask_module_css_default.capsuleCount,
									children: [
										passedTasks,
										"/",
										totalTasks
									]
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Menu, {
							open: menu,
							portal: true,
							align: "end",
							items: entries,
							onClose: () => setMenu(false),
							onSelect: handleMenuSelect,
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: LongTask_module_css_default.capsuleTrigger,
								"aria-label": t("jobActions"),
								"aria-haspopup": "menu",
								"aria-expanded": menu,
								onClick: () => setMenu((current) => !current),
								children: "▾"
							})
						})]
					}),
					error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "alert",
						className: LongTask_module_css_default.inlineAlert,
						title: error,
						children: error
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
						open: dialog === "extend",
						onClose: closeDialog,
						title: t("extendBudget"),
						closeLabel: t("closeDialog"),
						description: t("extendModalHint"),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LongTask_module_css_default.modalFooter,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: closeDialog,
								children: t("extendCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								disabled: busy || !hasPositiveExtension,
								onClick: () => void submitExtend(),
								children: t("extendSave")
							})]
						}),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LongTask_module_css_default.modalForm,
							children: [
								limits && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: LongTask_module_css_default.modalSummary,
									children: [
										t("budget"),
										": ",
										job.toolCalls,
										"/",
										limits.toolCalls,
										" · ",
										formatElapsedClock(elapsedMs),
										"/",
										limits.minutes,
										"m · ",
										formatCompactCount(totalTokens),
										"/",
										formatCompactCount(limits.modelTokens)
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LongTask_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendTools") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										"data-modal-autofocus": true,
										className: LongTask_module_css_default.controlInput,
										type: "number",
										min: "0",
										step: "1",
										placeholder: "0",
										value: extTools,
										onChange: (e) => setExtTools(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LongTask_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendMinutes") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LongTask_module_css_default.controlInput,
										type: "number",
										min: "0",
										step: "1",
										placeholder: "0",
										value: extMinutes,
										onChange: (e) => setExtMinutes(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LongTask_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendTokens") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LongTask_module_css_default.controlInput,
										type: "number",
										min: "0",
										step: "1000",
										placeholder: "0",
										value: extTokens,
										onChange: (e) => setExtTokens(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LongTask_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendCost") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LongTask_module_css_default.controlInput,
										type: "number",
										min: "0",
										step: "0.01",
										placeholder: "0",
										value: extCost,
										onChange: (e) => setExtCost(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: LongTask_module_css_default.modalField,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("extendAssessments") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: LongTask_module_css_default.controlInput,
										type: "number",
										min: "0",
										step: "1",
										placeholder: "0",
										value: extAssessments,
										onChange: (e) => setExtAssessments(e.target.value)
									})]
								}),
								modalError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									role: "alert",
									className: LongTask_module_css_default.error,
									children: modalError
								})
							]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
						open: dialog === "supplement",
						onClose: closeDialog,
						title: t("addRequirement"),
						closeLabel: t("closeDialog"),
						description: t("supplementModalHint"),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LongTask_module_css_default.modalFooter,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: closeDialog,
								children: t("supplementCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								disabled: busy || supplement.trim() === "",
								onClick: () => void submitSupplement(),
								children: t("supplementSave")
							})]
						}),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LongTask_module_css_default.modalForm,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								"data-modal-autofocus": true,
								className: LongTask_module_css_default.modalTextarea,
								rows: 4,
								maxLength: 4e3,
								"aria-label": t("addRequirement"),
								placeholder: t("supplementPlaceholder"),
								value: supplement,
								onChange: (e) => setSupplement(e.target.value)
							}), modalError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								role: "alert",
								className: LongTask_module_css_default.error,
								children: modalError
							})]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
						open: dialog === "confirmEnd",
						onClose: closeDialog,
						title: t("confirmEndTitle"),
						closeLabel: t("closeDialog"),
						description: t("confirmEndDesc"),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LongTask_module_css_default.modalFooter,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: closeDialog,
								children: t("extendCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								"data-modal-autofocus": true,
								disabled: busy,
								onClick: () => void runAction("end", true),
								children: t("confirmEndAction")
							})]
						}),
						children: modalError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							role: "alert",
							className: LongTask_module_css_default.error,
							children: modalError
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
						open: dialog === "confirmNew",
						onClose: closeDialog,
						title: t("confirmNewTitle"),
						closeLabel: t("closeDialog"),
						description: t("confirmNewDesc"),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: LongTask_module_css_default.modalFooter,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: closeDialog,
								children: t("extendCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								"data-modal-autofocus": true,
								disabled: busy,
								onClick: () => void runAction("new", true),
								children: t("confirmNewAction")
							})]
						}),
						children: modalError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							role: "alert",
							className: LongTask_module_css_default.error,
							children: modalError
						})
					})
				]
			});
		}
		const actionKeys = [
			"readFile",
			"editFile",
			"writeFile",
			"search",
			"command",
			"program",
			"plan",
			"review",
			"tool"
		];
		/** Historical plugin payloads are untyped, including those from newer versions. */
		function isStepUpdate(value) {
			if (!value || typeof value !== "object") return false;
			const { sourceSeq, actions, remaining } = value;
			return Number.isSafeInteger(sourceSeq) && sourceSeq >= 0 && Number.isSafeInteger(remaining) && remaining >= 0 && Array.isArray(actions) && actions.length > 0 && actions.length <= 3 && actions.every((action) => action && actionKeys.includes(action.kind) && typeof action.detail === "string" && action.detail.length <= 160);
		}
		//#endregion
		//#region src/client/StepUpdate.tsx
		const en$1 = {
			next: "Next action",
			readFile: "Read",
			editFile: "Edit",
			writeFile: "Write",
			search: "Search the workspace",
			command: "Run a command",
			program: "Run a tool program",
			plan: "Update the task plan",
			review: "Check task progress",
			tool: "Use",
			more: "additional actions"
		};
		const zh$1 = {
			next: "本步计划",
			readFile: "读取文件",
			editFile: "编辑文件",
			writeFile: "写入文件",
			search: "查找工作区内容",
			command: "运行命令",
			program: "执行工具程序",
			plan: "更新任务计划",
			review: "检查任务进度",
			tool: "调用工具",
			more: "项其他操作"
		};
		/** Each marker has its own durable key and sorts immediately before its native calls on replay. */
		const definition = {
			kind: "long-task-step-action",
			target: "chat",
			match: (event) => String(event.type) === "plugin:long-task/step-action" && "ignorable" in event && event.ignorable === true && isStepUpdate(event.data) && event.data.sourceSeq < event.seq ? {
				id: String(event.data.sourceSeq),
				role: "start"
			} : null,
			start: (_context, match) => match.event.data,
			update: (context) => context.state,
			buildViewNode: (context) => context.state ? {
				key: context.key,
				kind: "long-task-step-action",
				id: context.id,
				target: "chat",
				anchorSeq: context.state.sourceSeq,
				location: context.start?.location ?? { kind: "unresolved" },
				visibility: "visible",
				groupTree: "turn",
				data: context.state
			} : null
		};
		function StepActionRow({ node, t }) {
			const { actions, remaining } = node.data;
			const labels = actions.map(({ kind, detail }) => {
				if (!detail) return t(kind);
				if (kind === "command" || kind === "program") return detail;
				return t(kind) + " " + detail;
			});
			if (remaining) labels.push("+" + remaining + " " + t("more"));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
				className: LongTask_module_css_default.stepAction,
				"data-long-task-step-action": "",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("next") }),
					" ",
					labels.join(" · ")
				]
			});
		}
		function registerStepActionRow(ctx) {
			ctx.effect(() => ctx.locale.register("longTaskStep", {
				en: en$1,
				zh: zh$1
			}), "long task step copy");
			ctx.inject(["uiConversation"], (ctx) => {
				ctx.uiConversation.events.register(definition);
				ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
					name: "conversation.chat.node",
					key: "long-task-step-action",
					locale: "longTaskStep"
				}, StepActionRow));
			});
		}
		//#endregion
		//#region src/client/presets.ts
		/** Only the fields listed in a preset change when it is selected. */
		const presets = [
			{
				name: "presetBalanced",
				hint: "presetBalancedHint",
				values: {
					maxToolTurns: 30,
					snipAtRatio: .6,
					compactAtRatio: 0,
					turnTokenBudget: 0,
					budgetCompletionRatio: .9,
					budgetDiminishingDelta: 500,
					maxTokensRecoveryLimit: 3,
					planAgentModel: null
				}
			},
			{
				name: "presetLong",
				hint: "presetLongHint",
				values: {
					maxToolTurns: 0,
					snipAtRatio: .5,
					compactAtRatio: 0,
					turnTokenBudget: 0,
					budgetCompletionRatio: .9,
					budgetDiminishingDelta: 500,
					maxTokensRecoveryLimit: 10,
					planAgentModel: null
				}
			},
			{
				name: "presetFrugal",
				hint: "presetFrugalHint",
				values: {
					maxToolTurns: 12,
					snipAtRatio: .5,
					compactAtRatio: 0,
					turnTokenBudget: 6e3,
					budgetCompletionRatio: .9,
					budgetDiminishingDelta: 500,
					maxTokensRecoveryLimit: 3,
					planAgentModel: null
				}
			},
			{
				name: "presetCareful",
				hint: "presetCarefulHint",
				values: {
					maxToolTurns: 60,
					snipAtRatio: .75,
					compactAtRatio: 0,
					turnTokenBudget: 0,
					budgetCompletionRatio: .9,
					budgetDiminishingDelta: 500,
					maxTokensRecoveryLimit: 5,
					planAgentModel: null
				}
			}
		];
		/** Match the effective configuration, including settings saved by older versions. */
		function currentPreset(saved) {
			return presets.find((preset) => Object.entries(preset.values).every(([key, value]) => saved[key] === value));
		}
		//#endregion
		//#region src/client/SettingField.tsx
		function Feedback({ group, name, t }) {
			if (group.label !== name) return null;
			if (group.state === "error") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: LongTask_module_css_default.error,
				children: [
					t("notSaved"),
					" · ",
					group.error,
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => group.retry(),
						children: t("retry")
					})
				]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "status",
				className: LongTask_module_css_default.muted,
				children: group.state === "saving" ? t("saving") : t("saved")
			});
		}
		function Toggle({ value, change, ...field }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: LongTask_module_css_default.control,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: LongTask_module_css_default.field,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: field.t(field.name) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
						label: field.t(field.name),
						checked: value,
						disabled: field.disabled,
						onChange: change
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, { ...field })]
			});
		}
		function Choice({ value, change, options, ...field }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: LongTask_module_css_default.control,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					className: LongTask_module_css_default.field,
					children: [field.t(field.name), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
						className: LongTask_module_css_default.controlSelect,
						value,
						disabled: field.disabled,
						onChange: (event) => change(event.target.value),
						children: options.map(([id, label]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: id,
							children: label
						}, id))
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, { ...field })]
			});
		}
		function Edit({ value, change, type = "text", name, group, t, ...input }) {
			const [draft, setDraft] = (0, react.useState)(null);
			const [invalid, setInvalid] = (0, react.useState)("");
			const timer = (0, react.useRef)(void 0);
			const pending = (0, react.useRef)(null);
			const composing = (0, react.useRef)(false);
			const commit = (0, react.useRef)(change);
			commit.current = change;
			const hint = (0, react.useId)();
			function stopTimer() {
				if (timer.current !== void 0) clearTimeout(timer.current);
				timer.current = void 0;
			}
			function flush() {
				stopTimer();
				const entry = pending.current;
				if (!entry || entry.message || composing.current) return;
				pending.current = null;
				commit.current(entry.text);
				setDraft(null);
			}
			(0, react.useEffect)(() => () => {
				stopTimer();
				const entry = pending.current;
				pending.current = null;
				if (entry && !entry.message && !composing.current) commit.current(entry.text);
			}, []);
			function edit(element) {
				stopTimer();
				const text = element.value;
				const message = element.validity.valid ? "" : element.validationMessage;
				pending.current = {
					text,
					message
				};
				setDraft(text);
				setInvalid(message);
				if (type !== "password" && !message && !composing.current) timer.current = setTimeout(flush, 600);
			}
			let feedback = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, {
				name,
				group,
				t
			});
			if (invalid) feedback = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				id: hint,
				role: "alert",
				className: LongTask_module_css_default.error,
				children: [
					t("notSaved"),
					" · ",
					invalid
				]
			});
			else if (draft !== null) feedback = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				id: hint,
				role: "status",
				className: LongTask_module_css_default.muted,
				children: t(type === "password" ? "keyEditing" : "editing")
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: LongTask_module_css_default.control,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					className: LongTask_module_css_default.field,
					children: [t(name), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						...input,
						className: LongTask_module_css_default.controlInput,
						type,
						required: input.required ?? type === "number",
						value: draft ?? value,
						"aria-invalid": invalid ? true : void 0,
						"aria-describedby": draft !== null ? hint : void 0,
						onChange: (event) => edit(event.currentTarget),
						onBlur: flush,
						onCompositionStart: () => {
							composing.current = true;
							stopTimer();
						},
						onCompositionEnd: (event) => {
							composing.current = false;
							edit(event.currentTarget);
						},
						onKeyDown: (event) => {
							if (event.key === "Enter" && !composing.current && !event.nativeEvent.isComposing) {
								event.preventDefault();
								flush();
							}
						}
					})]
				}), feedback]
			});
		}
		//#endregion
		//#region src/client/Settings.tsx
		const budgetFields = [
			[
				"threshold",
				"threshold",
				0,
				100,
				"any"
			],
			[
				"noProgressLimit",
				"noProgress",
				1,
				20,
				1
			],
			[
				"maxToolCalls",
				"tools",
				1,
				1e5,
				1
			],
			[
				"maxAssessments",
				"assessments",
				1,
				1e4,
				1
			],
			[
				"maxMinutes",
				"minutes",
				1,
				10080,
				"any"
			]
		];
		const costFields = [
			[
				"maxModelTokens",
				"tokens",
				1e3,
				1e9
			],
			[
				"maxCost",
				"cost",
				0,
				1e6
			],
			[
				"inputPerMillion",
				"inputPrice",
				0,
				1e6
			],
			[
				"outputPerMillion",
				"outputPrice",
				0,
				1e6
			]
		];
		const loopFields = [
			[
				"snipAtRatio",
				0,
				1,
				"any"
			],
			[
				"compactAtRatio",
				0,
				1,
				"any"
			],
			[
				"turnTokenBudget",
				0,
				1e9,
				1
			],
			[
				"budgetCompletionRatio",
				0,
				1,
				"any"
			],
			[
				"budgetDiminishingDelta",
				0,
				1e9,
				1
			],
			[
				"maxTokensRecoveryLimit",
				0,
				1e3,
				1
			],
			[
				"layaReviewMaxRepairs",
				0,
				10,
				1
			],
			[
				"layaReviewTimeoutMs",
				1e3,
				36e5,
				1
			],
			[
				"layaReviewStallRounds",
				0,
				100,
				1
			]
		];
		const disciplineMainFields = [
			[
				"disciplineCallLimit",
				0,
				1e4,
				1,
				50
			],
			[
				"disciplineTurnTokens",
				0,
				1e9,
				1,
				5e6
			],
			[
				"disciplineContextWarn",
				0,
				1e7,
				1,
				15e4
			]
		];
		const disciplineAdvFields = [
			[
				"disciplineMinRounds",
				1,
				100,
				1,
				3
			],
			[
				"disciplineReviewAt",
				0,
				1e5,
				1,
				100
			],
			[
				"disciplineSessionStop",
				0,
				1e5,
				1,
				200
			],
			[
				"disciplineStopAfter",
				0,
				20,
				1,
				2
			],
			[
				"disciplineStickyTtlMinutes",
				1,
				240,
				1,
				30
			]
		];
		function serviceDot(phase) {
			if (phase === "ready") return "done";
			if (phase === "connecting" || phase === "checking") return "ongoing";
			if (phase === "failed") return "error";
			if (phase === "configured") return "warning";
			return "idle";
		}
		function Settings({ editor, t }) {
			(0, react.useSyncExternalStore)(editor.subscribe, editor.version);
			(0, react.useEffect)(() => {
				editor.open();
			}, [editor]);
			const signalTabs = (0, react.useId)();
			const testGuardTabs = (0, react.useId)();
			const disciplineTabs = (0, react.useId)();
			const presetRevision = (0, react.useRef)(0);
			const revision = presetRevision.current;
			const [testing, setTesting] = (0, react.useState)(false);
			const [reconnecting, setReconnecting] = (0, react.useState)(false);
			const [actionError, setActionError] = (0, react.useState)("");
			const [notice, setNotice] = (0, react.useState)("");
			const groups = editor.groups, reviewer = editor.reviewer, laya = editor.laya;
			const loadError = editor.loadError && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
				role: "alert",
				className: LongTask_module_css_default.error,
				children: [
					editor.loadError,
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => void editor.open(),
						children: t("retry")
					})
				]
			});
			if (!groups || !reviewer || !laya) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
				className: LongTask_module_css_default.settings,
				children: loadError || /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: LongTask_module_css_default.muted,
					children: t("loading")
				})
			});
			const { policy, delegation, budget, cost, loop } = groups;
			const review = groups.reviewer, local = groups.laya;
			const remote = review.value, prefs = local.value;
			const activePreset = currentPreset(loop.saved);
			const editParameter = (patch, name) => {
				if (revision === presetRevision.current || !(name in presets[0].values)) loop.change(patch, name);
			};
			const reviewBusy = testing || review.state === "saving" || review.state === "error";
			const localBusy = reconnecting || testing || local.state === "saving" || local.state === "error";
			const test = async (backend) => {
				setTesting(true);
				setActionError("");
				setNotice("");
				try {
					editor.reviewer = (await editor.actions.act({
						op: "testReviewer",
						backend
					})).reviewer;
					setNotice(t("testPassed"));
				} catch (error) {
					setActionError(error instanceof Error ? error.message : String(error));
					const snapshot = await editor.actions.act({ op: "settings" }).catch(() => null);
					if (snapshot) editor.reviewer = snapshot.reviewer;
				} finally {
					editor.notify();
					setTesting(false);
				}
			};
			const reconnect = async () => {
				setReconnecting(true);
				setActionError("");
				setNotice("");
				try {
					const nextLaya = await editor.actions.reconnect();
					editor.laya = nextLaya;
					if (nextLaya.phase === "ready") setNotice(t("reconnected"));
					else setActionError(nextLaya.error || t("reconnectFailed"));
				} catch (error) {
					setActionError(error instanceof Error ? error.message : String(error));
				} finally {
					editor.notify();
					setReconnecting(false);
				}
			};
			const enableLayaQuick = () => {
				setActionError("");
				setNotice("");
				local.change({ enabled: true }, "enabled");
			};
			const activePhase = remote.backend === "laya" ? laya.phase : reviewer.phase;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: LongTask_module_css_default.settings,
				children: [
					loadError,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: LongTask_module_css_default.muted,
						children: t("autoSaveHint")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LongTask_module_css_default.group,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("reviewerTitle") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("reviewerHint")
							}),
							policy.value.independentReview && remote.backend === "laya" && !prefs.enabled && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								role: "status",
								className: LongTask_module_css_default.warningBanner,
								"data-laya-disabled-warning": "",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("layaFirstUse") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "outline",
									disabled: localBusy,
									onClick: enableLayaQuick,
									children: t("enableLayaNow")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								name: "independentReview",
								t,
								group: policy,
								value: policy.value.independentReview,
								change: (v) => policy.change({ independentReview: v }, "independentReview")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LongTask_module_css_default.control,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LongTask_module_css_default.segmentedRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("reviewerSignals") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
											id: signalTabs,
											label: t("reviewerSignals"),
											value: policy.value.reviewerSignals,
											options: [
												{
													value: "off",
													label: t("signalOff")
												},
												{
													value: "observe",
													label: t("signalObserve")
												},
												{
													value: "gate",
													label: t("signalGate")
												}
											],
											onChange: (reviewerSignals) => policy.change({ reviewerSignals }, "reviewerSignals")
										})]
									}),
									[
										"off",
										"observe",
										"gate"
									].map((mode) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										id: `${signalTabs}-${mode}-panel`,
										role: "tabpanel",
										"aria-labelledby": `${signalTabs}-${mode}`,
										hidden: mode !== policy.value.reviewerSignals,
										children: [mode === "observe" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: LongTask_module_css_default.muted,
											children: t("signalObserveHint")
										}), mode === "gate" && policy.value.reviewerSignals === "gate" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: LongTask_module_css_default.muted,
											children: t("signalGateHint")
										}), signalKeys.map((key) => {
											const name = key.slice(7);
											const value = policy.value.reviewerSignalGates[name];
											return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
												name: key,
												group: policy,
												t,
												type: "number",
												required: false,
												min: 0,
												max: 100,
												step: "any",
												value: value === void 0 ? "" : Number((100 * value).toFixed(8)),
												change: (text) => {
													const gates = { ...policy.value.reviewerSignalGates };
													if (!text.trim()) delete gates[name];
													else gates[name] = Number(text) / 100;
													policy.change({ reviewerSignalGates: gates }, key);
												}
											}, key);
										})] })]
									}, mode)),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, {
										group: policy,
										name: "reviewerSignals",
										t
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LongTask_module_css_default.control,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LongTask_module_css_default.segmentedRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("testGuard") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
											id: testGuardTabs,
											label: t("testGuard"),
											value: policy.value.testGuard ?? "gate",
											options: [
												{
													value: "off",
													label: t("testGuardOff")
												},
												{
													value: "observe",
													label: t("testGuardObserve")
												},
												{
													value: "gate",
													label: t("testGuardGate")
												}
											],
											onChange: (testGuard) => policy.change({ testGuard }, "testGuard")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: LongTask_module_css_default.muted,
										children: t((policy.value.testGuard ?? "gate") === "gate" ? "testGuardGateHint" : (policy.value.testGuard ?? "gate") === "observe" ? "testGuardObserveHint" : "testGuardOffHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, {
										group: policy,
										name: "testGuard",
										t
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Choice, {
								name: "nonCodingMode",
								t,
								group: policy,
								value: policy.value.nonCodingMode,
								options: [
									["direct", t("ncDirect")],
									["selfCheck", t("ncSelfCheck")],
									["independent", t("ncIndependent")]
								],
								change: (v) => policy.change({ nonCodingMode: v }, "nonCodingMode")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("routingHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("checksHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Choice, {
								name: "reviewerBackend",
								t,
								group: review,
								disabled: testing,
								value: remote.backend,
								options: [
									["laya", t("localLaya")],
									["jev", t("cloudJev")],
									["subagent", t("subagentReviewer")]
								],
								change: (v) => {
									setActionError("");
									setNotice("");
									review.change({ backend: v }, "reviewerBackend");
								}
							}),
							remote.backend === "laya" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Choice, {
								name: "reviewerRole",
								t,
								group: policy,
								value: policy.value.reviewerRole,
								options: [["advisory", t("reviewerAdvisory")], ["gate", t("reviewerGate")]],
								change: (reviewerRole) => policy.change({ reviewerRole }, "reviewerRole")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LongTask_module_css_default.backendPanel,
								"data-active-backend": remote.backend,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LongTask_module_css_default.backendStatusRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, {
												state: serviceDot(activePhase),
												size: activePhase === "connecting" || activePhase === "checking" ? 12 : 8
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(remote.backend === "jev" ? "cloudJev" : remote.backend === "subagent" ? "subagentReviewer" : "localLaya") }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: LongTask_module_css_default.muted,
												children: ["· ", t(activePhase)]
											}),
											remote.backend === "laya" && laya.actualDevice && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: LongTask_module_css_default.muted,
												children: [
													"· ",
													t("actualDevice"),
													": ",
													laya.actualDevice
												]
											})
										]
									}),
									remote.backend === "laya" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										laya.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											role: "alert",
											className: LongTask_module_css_default.error,
											children: laya.error
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
											name: "enabled",
											t,
											group: local,
											value: prefs.enabled,
											disabled: testing || reconnecting,
											change: (enabled) => local.change({ enabled }, "enabled")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "launcher",
											t,
											group: local,
											required: true,
											value: prefs.launcher,
											disabled: testing || reconnecting,
											change: (launcher) => local.change({ launcher }, "launcher")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Choice, {
											name: "device",
											t,
											group: local,
											value: prefs.device,
											disabled: testing || reconnecting,
											options: [
												["auto", t("deviceAuto")],
												["cpu", t("deviceCpu")],
												["mps", t("deviceMps")],
												["cuda", t("deviceCuda")]
											],
											change: (device) => local.change({ device }, "device")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "localModels",
											t,
											group: local,
											required: true,
											value: prefs.models.join(", "),
											disabled: testing || reconnecting,
											change: (v) => local.change({ models: v.split(",").map((name) => name.trim()) }, "localModels")
										}),
										["preload", "offline"].map((name) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
											name,
											t,
											group: local,
											value: prefs[name],
											disabled: testing || reconnecting,
											change: (v) => local.change({ [name]: v }, name)
										}, name)),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "localTimeout",
											t,
											group: local,
											type: "number",
											min: 1e3,
											max: 36e5,
											value: prefs.timeoutMs,
											disabled: testing || reconnecting,
											change: (v) => local.change({ timeoutMs: Number(v) }, "localTimeout")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: LongTask_module_css_default.actions,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
												variant: "outline",
												disabled: localBusy,
												onClick: () => void reconnect(),
												children: t("reconnect")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
												variant: "outline",
												disabled: localBusy || laya.phase !== "ready",
												onClick: () => void test("laya"),
												children: t("testLaya")
											})]
										}),
										laya.tools.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
											className: LongTask_module_css_default.subDetails,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
												t("availableTools"),
												" (",
												laya.tools.length,
												")"
											] }), laya.tools.map((tool) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
												className: LongTask_module_css_default.subDetails,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: tool.name }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														className: LongTask_module_css_default.muted,
														children: tool.description
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
														className: LongTask_module_css_default.code,
														children: tool.schema
													})
												]
											}, tool.name))]
										})
									] }),
									remote.backend === "jev" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
											className: LongTask_module_css_default.muted,
											children: [
												t("jevProtocol"),
												" · ",
												t(reviewer.credentialConfigured ? "keySaved" : "keyMissing")
											]
										}),
										reviewer.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											role: "alert",
											className: LongTask_module_css_default.error,
											children: reviewer.error
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "endpoint",
											t,
											group: review,
											value: remote.endpoint,
											disabled: testing,
											change: (endpoint) => review.change({
												endpoint,
												apiKey: ""
											}, "endpoint")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "jevModel",
											t,
											group: review,
											required: true,
											value: remote.model,
											disabled: testing,
											change: (model) => review.change({ model }, "jevModel")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "apiKey",
											t,
											group: review,
											type: "password",
											autoComplete: "new-password",
											value: remote.apiKey,
											placeholder: t(reviewer.credentialConfigured ? "keyKeep" : "keyMissing"),
											disabled: testing,
											change: (key) => {
												if (key.trim() || remote.apiKey) review.change({
													apiKey: key.trim(),
													endpoint: remote.endpoint
												}, "apiKey");
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "jevTimeout",
											t,
											group: review,
											type: "number",
											min: 1e3,
											max: 36e5,
											value: remote.timeoutMs,
											disabled: testing,
											change: (v) => review.change({ timeoutMs: Number(v) }, "jevTimeout")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
											name: "jevCodeEvidence",
											t,
											group: review,
											disabled: testing,
											value: remote.codeEvidence,
											change: (v) => review.change({ codeEvidence: v }, "jevCodeEvidence")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: LongTask_module_css_default.muted,
											children: t("cloudHint")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: LongTask_module_css_default.actions,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
												variant: "outline",
												disabled: reviewBusy || !reviewer.credentialConfigured,
												onClick: () => void test("jev"),
												children: t("testJev")
											})
										})
									] }),
									remote.backend === "subagent" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: LongTask_module_css_default.muted,
											children: t("subagentHint")
										}),
										reviewer.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											role: "alert",
											className: LongTask_module_css_default.error,
											children: reviewer.error
										}),
										[
											["subagentProvider", "subagentProviderAuto"],
											["subagentModelProvider", "subagentModelProviderInherit"],
											["subagentModel", "subagentModelInherit"]
										].map(([name, placeholder]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name,
											t,
											group: review,
											value: remote[name],
											disabled: testing,
											placeholder: t(placeholder),
											change: (value) => review.change({ [name]: value }, name)
										}, name)),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
											name: "subagentTimeout",
											t,
											group: review,
											type: "number",
											min: 1e3,
											max: 36e5,
											value: remote.timeoutMs,
											disabled: testing,
											change: (v) => review.change({ timeoutMs: Number(v) }, "subagentTimeout")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: LongTask_module_css_default.actions,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
												variant: "outline",
												disabled: reviewBusy,
												onClick: () => void test("subagent"),
												children: t("testSubagent")
											})
										})
									] }),
									testing && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
										role: "status",
										className: LongTask_module_css_default.muted,
										children: [
											t("checking"),
											" ",
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
												variant: "outline",
												onClick: () => void editor.actions.act({ op: "cancelReviewerTest" }).catch((e) => setActionError(String(e))),
												children: t("cancelTest")
											})
										]
									}),
									actionError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										role: "alert",
										className: LongTask_module_css_default.error,
										children: actionError
									}),
									notice && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										role: "status",
										className: LongTask_module_css_default.successNote,
										children: notice
									}),
									reviewer.test && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
										role: "status",
										className: LongTask_module_css_default.muted,
										children: [
											reviewer.test.backend === "jev" ? "JEV" : reviewer.test.backend === "subagent" ? t("subagentReviewer") : "Laya",
											" · ",
											reviewer.test.model ?? "—",
											" · ",
											reviewer.test.rate == null ? "—" : (reviewer.test.rate * 100).toFixed(1) + "%",
											" · ",
											reviewer.test.elapsedMs,
											" ms · ",
											t("testSample")
										]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LongTask_module_css_default.group,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("parallelTitle") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("parallelHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								name: "autoDelegate",
								t,
								group: delegation,
								value: delegation.value.autoDelegate,
								change: (v) => delegation.change({ autoDelegate: v }, "autoDelegate")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
								name: "maxDelegates",
								t,
								group: delegation,
								type: "number",
								min: 1,
								max: 8,
								value: delegation.value.maxDelegates,
								disabled: !delegation.value.autoDelegate,
								change: (v) => delegation.change({ maxDelegates: Number(v) }, "maxDelegates")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("delegateHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LongTask_module_css_default.group,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("budgetsTitle") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("budgetScopeHint")
							}),
							budgetFields.map(([key, name, min, max, step]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
								name,
								t,
								group: budget,
								type: "number",
								min,
								max,
								step,
								value: budget.value[key],
								change: (v) => budget.change({ [key]: Number(v) }, name)
							}, key)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("costAdvanced") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LongTask_module_css_default.muted,
									children: t("costHint")
								}),
								costFields.map(([key, name, min, max]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
									name,
									t,
									group: cost,
									type: "number",
									min,
									max,
									step: "any",
									value: cost.value[key],
									change: (v) => cost.change({ [key]: Number(v) }, name)
								}, key))
							] })
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LongTask_module_css_default.group,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("claudeLoop") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("presetHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: LongTask_module_css_default.presets,
								role: "group",
								"aria-label": t("claudeLoop"),
								children: presets.map((p) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									className: LongTask_module_css_default.presetButton,
									"aria-pressed": activePreset === p,
									onClick: () => {
										presetRevision.current++;
										loop.change(p.values, p.name);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [activePreset === p && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: LongTask_module_css_default.presetCheck,
										"aria-hidden": "true",
										children: "✓ "
									}), t(p.name)] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: LongTask_module_css_default.presetHint,
										children: t(p.hint)
									})]
								}, p.name))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: LongTask_module_css_default.presetStatus,
								role: "status",
								children: [
									t("currentLoop"),
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(activePreset?.name ?? "customPreset") })
								]
							}),
							presets.map((p) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, {
								name: p.name,
								group: loop,
								t
							}, p.name)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
								name: "maxToolTurns",
								t,
								group: loop,
								type: "number",
								min: 0,
								max: 1e5,
								value: loop.value.maxToolTurns,
								change: (v) => editParameter({ maxToolTurns: Number(v) }, "maxToolTurns")
							}, "turns-" + revision),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Choice, {
								name: "loopScope",
								t,
								group: loop,
								value: loop.value.scope,
								options: [["long", t("scopeLong")], ["all", t("scopeAll")]],
								change: (scope) => loop.change({ scope }, "loopScope")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("scopeHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								name: "deferMcpTools",
								t,
								group: loop,
								value: loop.value.deferMcpTools,
								change: (v) => loop.change({ deferMcpTools: v }, "deferMcpTools")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("toolHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("deferHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								name: "confirmPlan",
								t,
								group: loop,
								value: loop.value.confirmPlan,
								change: (v) => loop.change({ confirmPlan: v }, "confirmPlan")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								name: "disciplineStickyEnabled",
								t,
								group: loop,
								value: loop.value.disciplineStickyEnabled ?? true,
								change: (v) => loop.change({ disciplineStickyEnabled: v }, "disciplineStickyEnabled")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: LongTask_module_css_default.muted,
								children: t("disciplineStickyHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: LongTask_module_css_default.subGroup,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: t("disciplineTitle") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: LongTask_module_css_default.muted,
										children: t("disciplineHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: LongTask_module_css_default.control,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: LongTask_module_css_default.segmentedRow,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("disciplineMode") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
													id: disciplineTabs,
													label: t("disciplineMode"),
													value: loop.value.disciplineMode ?? "guard",
													options: [
														{
															value: "guard",
															label: t("disciplineModeGuard")
														},
														{
															value: "advisory",
															label: t("disciplineModeAdvisory")
														},
														{
															value: "observe",
															label: t("disciplineModeObserve")
														},
														{
															value: "off",
															label: t("disciplineModeOff")
														}
													],
													onChange: (disciplineMode) => loop.change({ disciplineMode }, "disciplineMode")
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
												className: LongTask_module_css_default.muted,
												children: t((loop.value.disciplineMode ?? "guard") === "guard" ? "disciplineModeGuardHint" : (loop.value.disciplineMode ?? "guard") === "advisory" ? "disciplineModeAdvisoryHint" : (loop.value.disciplineMode ?? "guard") === "observe" ? "disciplineModeObserveHint" : "disciplineModeOffHint")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Feedback, {
												group: loop,
												name: "disciplineMode",
												t
											})
										]
									}),
									(loop.value.disciplineMode ?? "guard") !== "off" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Choice, {
											name: "disciplineScope",
											t,
											group: loop,
											value: loop.value.disciplineScope ?? "all",
											options: [["all", t("disciplineScopeAll")], ["ordinary", t("disciplineScopeOrdinary")]],
											change: (disciplineScope) => loop.change({ disciplineScope }, "disciplineScope")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
											name: "disciplineReplyStats",
											t,
											group: loop,
											value: loop.value.disciplineReplyStats ?? true,
											change: (v) => loop.change({ disciplineReplyStats: v }, "disciplineReplyStats")
										}),
										((loop.value.disciplineMode ?? "guard") === "guard" || (loop.value.disciplineMode ?? "guard") === "advisory") && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
												name: "disciplineReadMemory",
												t,
												group: loop,
												value: loop.value.disciplineReadMemory ?? true,
												change: (v) => loop.change({ disciplineReadMemory: v }, "disciplineReadMemory")
											}),
											disciplineMainFields.map(([name, min, max, step, fallback]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
												name,
												t,
												group: loop,
												type: "number",
												min,
												max,
												step,
												value: loop.value[name] ?? fallback,
												change: (v) => editParameter({ [name]: Number(v) }, name)
											}, name)),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("disciplineAdvanced") }), disciplineAdvFields.map(([name, min, max, step, fallback]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
												name,
												t,
												group: loop,
												type: "number",
												min,
												max,
												step,
												value: loop.value[name] ?? fallback,
												change: (v) => editParameter({ [name]: Number(v) }, name)
											}, name))] })
										] })
									] })
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("loopAdvanced") }),
								loopFields.map(([name, min, max, step]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
									name,
									t,
									group: loop,
									type: "number",
									min,
									max,
									step,
									value: loop.value[name],
									change: (v) => editParameter({ [name]: Number(v) }, name)
								}, name in presets[0].values ? name + revision : name)),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Edit, {
									name: "planAgentModel",
									t,
									group: loop,
									value: loop.value.planAgentModel ?? "",
									change: (v) => editParameter({ planAgentModel: v.trim() || null }, "planAgentModel")
								}, "plan-" + revision),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: LongTask_module_css_default.muted,
									children: t("loopAdvancedHint")
								})
							] })
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/settings-editor.ts
		var SaveGroup = class {
			saved;
			write;
			notify;
			label;
			state = "idle";
			error = "";
			pending = {};
			writing;
			constructor(saved, write, notify) {
				this.saved = saved;
				this.write = write;
				this.notify = notify;
			}
			get value() {
				return {
					...this.saved,
					...this.writing,
					...this.pending
				};
			}
			change(patch, label) {
				this.label = label;
				Object.assign(this.pending, patch);
				this.retry();
			}
			retry() {
				if (this.writing) this.notify();
				else if (Object.keys(this.pending).length) this.flush();
			}
			async flush() {
				const patch = this.pending;
				this.pending = {};
				this.writing = patch;
				this.state = "saving";
				this.error = "";
				this.notify();
				try {
					this.saved = await this.write(patch);
					this.state = "saved";
				} catch (error) {
					const hasNewEdits = Object.keys(this.pending).length > 0;
					this.pending = {
						...patch,
						...this.pending
					};
					this.state = "error";
					this.error = error instanceof Error ? error.message : String(error);
					if (!hasNewEdits) {
						this.writing = void 0;
						this.notify();
						return;
					}
				}
				this.writing = void 0;
				if (Object.keys(this.pending).length) this.retry();
				else this.notify();
			}
		};
		function sections(settings) {
			const { independentReview, nonCodingMode, reviewerArbitration: _retiredArbitration, reviewerArbitrationMargin: _retiredMargin, reviewerRole = "advisory", reviewerSignals = "off", reviewerSignalGates = {}, testGuard = "gate", autoDelegate, maxDelegates, maxCost, inputPerMillion, outputPerMillion, maxModelTokens, confirmPlan, ...budget } = settings;
			return {
				policy: {
					independentReview,
					nonCodingMode,
					reviewerRole,
					reviewerSignals,
					reviewerSignalGates,
					testGuard
				},
				delegation: {
					autoDelegate,
					maxDelegates
				},
				budget,
				cost: {
					maxCost,
					inputPerMillion,
					outputPerMillion,
					maxModelTokens
				}
			};
		}
		function createGroups(editor, snapshot, laya) {
			const { actions, notify } = editor;
			const settings = sections(snapshot.settings);
			return {
				policy: new SaveGroup(settings.policy, async ({ independentReview, ...patch }) => {
					return sections((await actions.act({
						op: "saveReviewPolicy",
						...patch,
						...independentReview === void 0 ? {} : { enabled: independentReview }
					})).settings).policy;
				}, notify),
				delegation: new SaveGroup(settings.delegation, async (patch) => sections((await actions.act({
					op: "saveReviewPolicy",
					...patch
				})).settings).delegation, notify),
				budget: new SaveGroup(settings.budget, async (patch) => sections((await actions.act({
					op: "save",
					...patch
				})).settings).budget, notify),
				cost: new SaveGroup(settings.cost, async (patch) => sections((await actions.act({
					op: "save",
					...patch
				})).settings).cost, notify),
				loop: new SaveGroup(snapshot.loop, async (loop) => (await actions.act({
					op: "saveLoop",
					loop
				})).loop, notify),
				reviewer: new SaveGroup({
					...snapshot.reviewer.settings,
					apiKey: ""
				}, async ({ apiKey, ...reviewer }) => {
					const saved = await actions.act({
						op: "patchReviewer",
						reviewer,
						...apiKey ? { apiKey } : {}
					});
					editor.reviewer = saved.reviewer;
					return {
						...saved.reviewer.settings,
						apiKey: ""
					};
				}, notify),
				laya: new SaveGroup(laya.settings, async (patch) => {
					editor.laya = await actions.saveLaya(patch);
					return editor.laya.settings;
				}, notify)
			};
		}
		/** The editor belongs to the plugin so a closing settings pane can finish its last write. */
		var SettingsEditor = class {
			actions;
			groups;
			reviewer;
			laya;
			loadError = "";
			revision = 0;
			opening = 0;
			listeners = /* @__PURE__ */ new Set();
			constructor(actions) {
				this.actions = actions;
			}
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			version = () => this.revision;
			notify = () => {
				this.revision++;
				for (const listener of this.listeners) listener();
			};
			async open() {
				if (this.groups && Object.values(this.groups).some((group) => group.state === "saving" || group.state === "error")) return;
				const ticket = ++this.opening;
				const revision = this.revision;
				try {
					const [snapshot, laya] = await Promise.all([this.actions.act({ op: "settings" }), this.actions.layaStatus()]);
					if (ticket !== this.opening || revision !== this.revision) return;
					this.groups = createGroups(this, snapshot, laya);
					this.reviewer = snapshot.reviewer;
					this.laya = laya;
					this.loadError = "";
				} catch (error) {
					if (ticket !== this.opening || revision !== this.revision) return;
					this.loadError = error instanceof Error ? error.message : String(error);
				}
				this.notify();
			}
		};
		//#endregion
		//#region src/client/locales.ts
		const en = {
			...criterionEn,
			...signalEn,
			reviewerSignals: "Acceptance signals",
			signalOff: "Off",
			signalObserve: "Observe",
			signalGate: "Use as gates",
			signalObserveHint: "Record and display signals without affecting acceptance.",
			signalGateHint: "Minimum score per signal (0–100%). Leave blank to omit a gate.",
			signalReports: "Acceptance signals",
			testGuard: "Test integrity guard",
			testGuardOff: "Disabled",
			testGuardObserve: "Log only",
			testGuardGate: "Block (gate)",
			testGuardOffHint: "Disable host-side test file protection and weakening checks.",
			testGuardObserveHint: "Record undeclared test/config edits, weakening patterns and skip increases without blocking.",
			testGuardGateHint: "Directly blocks undeclared test/config/CI edits and weakening patterns (.skip, commented tests, @ts-ignore, as any, trivial assertions); triggers review if skipped tests increase. Declare intentional edits via plan.md testEdits.",
			reportCost: "Estimated cost",
			reportTestGuard: "Test guard",
			autoSaveHint: "Changes save automatically. Each setting shows its save status.",
			saving: "Saving…",
			notSaved: "Not saved",
			retry: "Retry",
			editing: "Editing…",
			keyEditing: "Press Enter or leave the field to save the key.",
			presetHint: "Choose a preset or adjust individual parameters. Changes save automatically.",
			independentReview: "Enable independent acceptance for code tasks",
			saveReviewPolicy: "Save acceptance switch",
			routingHint: "The main model first identifies code tasks. Non-code work follows the saved non-code mode; code uses plan.md plus Laya/Jev when enabled, or a normal task plan plus primary self-review when disabled. Applies to new jobs only.",
			routing: "Analyzing request",
			nonCoding: "Non-code · normal answer",
			selfReview: "Primary self-review",
			completedNormal: "Completed",
			jobActions: "Auto-Loop controls",
			claudeLoop: "Claude Loop",
			presetBalanced: "Balanced (recommended)",
			presetBalancedHint: "30 steps · trim at 60% · 3 resumes",
			presetLong: "Long tasks",
			presetLongHint: "Unlimited steps · trim at 50% · 10 resumes",
			presetFrugal: "Save tokens",
			presetFrugalHint: "12 steps · 6,000 output target · 3 resumes",
			presetCareful: "Careful review",
			presetCarefulHint: "60 steps · trim at 75% · 5 resumes",
			currentLoop: "Current mode",
			customPreset: "Custom",
			unlimited: "Unlimited",
			toolSteps: "steps per turn",
			trimContext: "trim threshold",
			resumes: "automatic resumes",
			maxToolTurns: "Tool-use steps per turn (0: unlimited)",
			deferMcpTools: "Discover MCP tools before loading schemas",
			toolHint: "Per-turn steps and the total long-task tool budget apply together. The sidebar retains per-turn and session tool counts.",
			loopAdvanced: "Claude Loop advanced settings",
			snipAtRatio: "Trim context ratio (0–1; 0 disables)",
			compactAtRatio: "Compact context ratio (0–1; 0 disables)",
			turnTokenBudget: "Output target per turn (0 disables)",
			budgetCompletionRatio: "Output target completion ratio (0–1)",
			budgetDiminishingDelta: "Minimum output progress (tokens)",
			maxTokensRecoveryLimit: "Resumes after output limit (0 disables)",
			layaReviewMaxRepairs: "Maximum automatic repairs (0: budget-limited)",
			layaReviewTimeoutMs: "Assessment timeout (ms)",
			layaReviewStallRounds: "Unchanged-repair limit (0 disables)",
			planAgentModel: "Planning helper model (blank: inherit)",
			loopAdvancedHint: "Keep compaction ratio at 0 while automatic compaction is enabled. Long tasks also obey failure and resource budgets.",
			saveLoop: "Save Claude Loop",
			reviewerTitle: "Model acceptance",
			reviewerHint: "Choose local Laya, cloud Jev or a read-only subagent for new tasks. Existing tasks retain their reviewer and accepted records.",
			reviewerBackend: "Reviewer for new tasks",
			subagentReviewer: "Subagent reviewer",
			subagentHint: "A read-only DSH subagent reviews each item and the final candidate: it verifies files and evidence itself, cannot modify anything, and returns one structured score. Choose a provider registered in the subagent settings.",
			subagentProvider: "Subagent provider (blank: first usable)",
			subagentProviderAuto: "Automatic: first usable provider",
			subagentModel: "Reviewer model (optional)",
			subagentModelInherit: "Blank: follow this session's route",
			subagentModelProvider: "Reviewer model provider (optional)",
			subagentModelProviderInherit: "Blank: follow this session's provider",
			subagentTimeout: "Subagent review timeout (ms)",
			testSubagent: "Validate subagent availability",
			reviewerArbitration: "Primary-model boundary arbitration",
			arbitrationMargin: "Boundary band around the threshold (points; 0 disables)",
			arbitrationHint: "When enabled, an unsuccessful overall score inside threshold ± margin may be re-examined once by the primary model with real evidence. Passing still requires the threshold rate and confirmed mandatory criteria. Off by default; frozen per task.",
			arbitrationAdvanced: "Boundary arbitration (advanced)",
			localLaya: "Local Laya",
			cloudJev: "Cloud JEV",
			saveReviewer: "Save reviewer and interface",
			jevProtocol: "TypeSafe System One protocol: POST the full endpoint below.",
			cloudStatus: "Cloud interface",
			unconfigured: "Not configured",
			configured: "Configured, not verified",
			checking: "Checking…",
			keySaved: "Key stored",
			keyMissing: "No key configured",
			endpoint: "Full API endpoint",
			jevModel: "Jev model",
			apiKey: "API key (blank: keep stored key)",
			keyKeep: "Stored; leave blank to keep",
			jevTimeout: "Cloud request timeout (ms)",
			cloudHint: "Cloud mode sends requirements, results and cited evidence to your saved endpoint. Keys stay in the Host credential store. No automatic fallback.",
			testJev: "Validate Jev model",
			testLaya: "Validate Laya model",
			preload: "Preload local models",
			localModels: "Local checkpoints (comma-separated)",
			localTimeout: "Local request timeout (ms)",
			availableTools: "Local model tools",
			reconnected: "Local service reconnected",
			reconnectFailed: "Local service did not reach ready state. Check the launcher and logs.",
			enableLayaNow: "Enable and connect Laya",
			deviceAuto: "Auto-detect",
			deviceCpu: "CPU",
			deviceMps: "Apple Silicon (MPS)",
			deviceCuda: "NVIDIA GPU (CUDA)",
			testPassed: "A valid model response was received.",
			cancelTest: "Cancel validation",
			testSample: "Fixed sample only; this does not accept any task.",
			parallelTitle: "Parallel execution",
			parallelHint: "Applies to new tasks only. After plan.md is imported, the primary model may hand independent execution items to up to the configured number of teammates or subagents.",
			autoDelegate: "Let the model delegate independent tasks in parallel",
			maxDelegates: "Maximum parallel delegates (1–8)",
			delegateHint: "Delegation never replaces acceptance: the primary model verifies files, diffs and checks itself, then submits item and overall acceptance with real evidence. Delegates share the working directory, so disjoint affectedPaths is a constraint between workers, not a file lock.",
			budgetsTitle: "Auto-Loop acceptance and budgets",
			costAdvanced: "Token and cost budgets",
			ready: "Ready",
			connecting: "Connecting",
			disabled: "Disabled",
			failed: "Unavailable",
			actualDevice: "Actual device",
			saveBudgets: "Save budgets",
			saveService: "Save acceptance service",
			tokens: "Model token budget (tokens)",
			cost: "Estimated cost budget (0 disables)",
			inputPrice: "Input price per million tokens",
			outputPrice: "Output price per million tokens",
			costHint: "Use the same currency for budget and prices. The estimate covers non-cached input and output tokens; provider cache reads are not included. Unavailable usage pauses a cost-limited task.",
			title: "Auto-Loop",
			ordinary: "Normal",
			long: "Auto-Loop",
			pause: "Pause",
			resume: "Continue",
			confirmAndResume: "Confirm plan & continue",
			awaitingPlan: "Confirm plan",
			waitingResponse: "Awaiting reply",
			end: "End task",
			newJob: "New task",
			active: "Running",
			paused: "Paused",
			blocked: "Blocked",
			done: "Accepted",
			ended: "Ended",
			idle: "Ready",
			modeLabel: "Execution mode",
			open: "Open progress panel",
			loading: "Loading…",
			save: "Save",
			saved: "Saved",
			threshold: "Acceptance threshold (%)",
			noProgress: "Consecutive failed repairs",
			tools: "Tool call budget",
			assessments: "Assessment budget",
			minutes: "Active time budget (minutes)",
			advanced: "Local acceptance service",
			enabled: "Enable local Laya",
			launcher: "Launcher",
			device: "Device",
			offline: "Offline cache",
			reconnect: "Reconnect",
			changes: "Accepted artifacts changed; targeted revalidation required",
			reason: "Status",
			current: "Current item",
			service: "Acceptance service",
			plan: "Plan",
			hint: "Explicitly enable per conversation. Plans and accepted records survive compression and new turns.",
			unknown: "Previous action has no confirmed result. Verify its artifacts before continuing.",
			ack: "Confirm uncertain actions verified",
			enableService: "Enable and connect Laya before starting.",
			layaFirstUse: "Independent acceptance is on but local Laya is disabled; the first code task will block until it is enabled and connected.",
			viewPlan: "View plan path",
			budget: "Budget",
			budgetGlobal: "Budget follows global settings",
			budgetWarn80: "80% used",
			extendBudget: "Extend budget",
			extendModalHint: "Added amounts apply immediately to this task without changing global defaults.",
			extendTools: "Additional tool calls",
			extendMinutes: "Additional minutes",
			extendTokens: "Additional model tokens",
			extendCost: "Additional cost budget",
			extendAssessments: "Additional assessments",
			decision_deterministic: "Host checks",
			decision_model: "Reviewer decision",
			decision_self: "Primary-model self-check",
			advisoryHeading: "Laya advisory",
			reviewerRole: "Laya’s role",
			reviewerAdvisory: "Advise",
			reviewerGate: "Decide acceptance",
			exportReport: "Export acceptance report",
			addRequirement: "Add requirement",
			supplementModalHint: "Appended constraints join the durable requirement for subsequent item and overall reviews.",
			supplementPlaceholder: "Describe the additional requirement or constraint…",
			supplementSave: "Add requirement",
			supplementCancel: "Cancel",
			closeDialog: "Close dialog",
			confirmEndTitle: "End current Auto-Loop task?",
			confirmEndDesc: "Execution stops and the conversation returns to normal mode. Accepted items remain recorded in session history.",
			confirmEndAction: "End task",
			confirmNewTitle: "Start a new Auto-Loop task?",
			confirmNewDesc: "The unfinished task will be archived with its accepted history, and a fresh task budget and plan will start.",
			confirmNewAction: "Start new task",
			reportHeading: "Auto-Loop Acceptance Report",
			reportJobId: "Task ID",
			reportStatus: "Status",
			reportRoute: "Route & Reviewer",
			reportElapsed: "Active time",
			reportTools: "Tool calls",
			reportTokens: "Model tokens",
			reportAssessments: "Assessments",
			reportAccepted: "Accepted items",
			reportNone: "None yet",
			reportChanges: "Changed deliverables awaiting revalidation",
			reportPaths: "paths",
			notifyTitle: "Auto-Loop",
			notifyPaused: "paused",
			notifyBlocked: "blocked",
			notifyDone: "accepted",
			confirmPlan: "Confirm the plan before execution",
			extendSave: "Add budget",
			extendCancel: "Cancel",
			budgetScopeHint: "Saved budgets apply to new tasks; running tasks keep their own limits and can be extended from the task menu.",
			jevCodeEvidence: "Send deliverable diffs and check output to cloud review",
			checksHint: "plan.md tasks may declare checks: shell commands the host runs before scoring; a failure blocks acceptance without a model review.",
			loopScope: "Loop mechanism scope",
			scopeAll: "All sessions",
			scopeLong: "Long-task mode only",
			scopeHint: "Snip, context pressure, per-turn step budgets and loop tools apply to every session or only inside long-task mode.",
			nonCodingMode: "Non-code task handling",
			ncDirect: "Answer directly",
			ncSelfCheck: "Plan + primary self-review",
			ncIndependent: "Plan + independent review",
			deferHint: "Applies to all sessions, not only long tasks. Unloaded MCP tools stay out of every request; the model searches and enables them through tool_catalog, and selections survive compaction and resume.",
			disciplineTitle: "Global Tool & Context Discipline",
			disciplineHint: "Governs batching, same-turn read reuse, high-context warnings, per-turn token checkpoints, and reply stats across DSH sessions. Changes take effect immediately.",
			disciplineMode: "Discipline mode",
			disciplineModeGuard: "Hard guard",
			disciplineModeAdvisory: "Soft guidance",
			disciplineModeObserve: "Observe only",
			disciplineModeOff: "Off",
			disciplineModeGuardHint: "Enforces per-turn call and input-token budgets, session checkpoints, and stops runaway turns after repeated denials.",
			disciplineModeAdvisoryHint: "Injects batching, high-context warnings and same-turn read reuse without hard-blocking tool calls.",
			disciplineModeObserveHint: "Tracks timing, tool rounds and context usage without injecting discipline rules or blocking tools.",
			disciplineModeOffHint: "Global tool and context discipline is paused.",
			disciplineScope: "Discipline coverage",
			disciplineScopeAll: "All primary sessions (active long tasks defer hard caps)",
			disciplineScopeOrdinary: "Ordinary sessions only",
			disciplineReplyStats: "Append runtime stats footer to replies",
			disciplineReadMemory: "Reuse unchanged same-turn read/grep/glob results",
			disciplineCallLimit: "Per-turn tool call limit (0 = unlimited)",
			disciplineTurnTokens: "Per-turn input token budget (0 = off)",
			disciplineContextWarn: "High-context warning threshold in tokens (0 = off)",
			disciplineAdvanced: "Discipline checkpoints & stop-loss (advanced)",
			disciplineMinRounds: "Minimum tool rounds before token budget applies",
			disciplineReviewAt: "Session calls before path-review checkpoint (0 = off)",
			disciplineSessionStop: "Session total tool call ceiling (0 = off)",
			disciplineStopAfter: "Extra denied steps before terminating turn (0 = never)",
			disciplineStickyEnabled: "Enable execution sticky note (`sticky_note` cursor)",
			disciplineStickyHint: "In Long Task mode (or `#即时贴` turns), tracks short-lived current/next/blocked cursor, survives compaction, auto-clears on finish or timeout, and shows live in the right cockpit.",
			disciplineStickyTtlMinutes: "Sticky note expiration timeout (minutes)"
		};
		const zh = {
			...criterionZh,
			...signalZh,
			reviewerSignals: "验收信号",
			signalOff: "关闭",
			signalObserve: "仅观察",
			signalGate: "参与验收",
			signalObserveHint: "记录并显示，不影响通过",
			signalGateHint: "每项填写最低通过比例（0–100%），留空表示不设门槛。",
			signalReports: "验收信号",
			testGuard: "测试保护",
			testGuardOff: "停用",
			testGuardObserve: "仅记录",
			testGuardGate: "直接拦截",
			testGuardOffHint: "关闭宿主侧测试文件修改保护与削弱写法检查。",
			testGuardObserveHint: "仅记录未声明的测试/配置改动、削弱写法与跳过用例增加，不拦截通过。",
			testGuardGateHint: "直接拦截未声明的测试/配置/CI 改动以及削弱写法（.skip、注释用例、@ts-ignore、as any、空断言）；跳过用例增加时触发复核。如需合法改测，在 plan.md 的 testEdits 中声明路径与原因。",
			reportCost: "预估费用",
			reportTestGuard: "测试保护",
			autoSaveHint: "修改会自动保存，每项设置旁会显示保存结果。",
			saving: "正在保存…",
			notSaved: "未保存",
			retry: "重试",
			editing: "输入中…",
			keyEditing: "按回车或移开焦点后保存密钥。",
			presetHint: "点选预设或调整下方参数都会自动保存。",
			independentReview: "代码任务启用独立验收",
			saveReviewPolicy: "保存验收开关",
			routingHint: "主模型先判断是否为代码任务。非代码任务按已保存的非代码模式处理；代码任务开启评审时按 plan.md 交由 Laya/Jev 验收，关闭时制定普通计划并由主模型自检。仅对新任务生效。",
			routing: "分析需求中",
			nonCoding: "非代码 · 正常回答",
			selfReview: "主模型自检",
			completedNormal: "已完成",
			jobActions: "Auto-Loop 操作",
			claudeLoop: "Claude Loop",
			presetBalanced: "省心默认（推荐）",
			presetBalancedHint: "每轮30步 · 60%开始精简 · 续写3次",
			presetLong: "长任务不打断",
			presetLongHint: "步数不限 · 50%开始精简 · 续写10次",
			presetFrugal: "省钱模式",
			presetFrugalHint: "每轮12步 · 输出目标6000 · 续写3次",
			presetCareful: "稳妥复核",
			presetCarefulHint: "每轮60步 · 75%开始精简 · 续写5次",
			currentLoop: "当前生效",
			customPreset: "自定义",
			unlimited: "不限",
			toolSteps: "步／轮",
			trimContext: "开始精简",
			resumes: "次自动续写",
			maxToolTurns: "每轮工具调用步数（0 为不限）",
			deferMcpTools: "先发现 MCP 工具，再加载调用参数",
			toolHint: "每轮步数和长任务总工具预算同时生效；侧栏保留本轮及全会话的调用统计。",
			loopAdvanced: "Claude Loop 高级设置",
			snipAtRatio: "上下文精简比例（0–1，0 为关闭）",
			compactAtRatio: "上下文压缩比例（0–1，0 为关闭）",
			turnTokenBudget: "每轮输出目标（0 为不设）",
			budgetCompletionRatio: "输出目标收尾比例（0–1）",
			budgetDiminishingDelta: "最低输出进展（Token）",
			maxTokensRecoveryLimit: "截断后自动续写次数（0 为关闭）",
			layaReviewMaxRepairs: "最多自动修复轮数（0 为按总预算）",
			layaReviewTimeoutMs: "验收超时（毫秒）",
			layaReviewStallRounds: "无变化修复上限（0 为关闭）",
			planAgentModel: "规划助手模型（留空跟随主模型）",
			loopAdvancedHint: "已启用自动压缩时，压缩比例请保持0。长任务仍受连续失败次数及资源总预算限制。",
			saveLoop: "保存 Claude Loop 配置",
			reviewerTitle: "模型验收",
			reviewerHint: "为新任务选择本地 Laya、云端 Jev 或只读子智能体；已有任务保留原验收模型和通过记录。",
			reviewerBackend: "新任务的验收模型",
			subagentReviewer: "子智能体评审",
			subagentHint: "由只读 DSH 子代理逐项与整体评审：自己核实文件与证据，不能修改任何内容，返回一个结构化评分。请选择子代理设置中已注册的提供方。",
			subagentProvider: "子代理提供方（留空：第一个可用）",
			subagentProviderAuto: "自动：第一个可用提供方",
			subagentModel: "评审模型（可选）",
			subagentModelInherit: "留空跟随当前会话路由",
			subagentModelProvider: "评审模型厂商（可选）",
			subagentModelProviderInherit: "留空跟随当前会话厂商",
			subagentTimeout: "子代理评审超时（毫秒）",
			testSubagent: "校验子代理可用性",
			reviewerArbitration: "主模型边界仲裁",
			arbitrationMargin: "阈值边界带（百分点，0 为关闭）",
			arbitrationHint: "开启后，整体评分未通过但落在阈值 ± 边界带内时，可由主模型带真实证据复核一次；仍需达到阈值并确认必选条件。默认关闭，随新任务固定。",
			arbitrationAdvanced: "边界仲裁（高级设置）",
			localLaya: "本地 Laya 模型",
			cloudJev: "云端 JEV 模型",
			saveReviewer: "保存验收模型与接口",
			jevProtocol: "使用 TypeSafe System One 协议，向下方完整接口地址发送 POST 请求。",
			cloudStatus: "云端接口状态",
			unconfigured: "未配置",
			configured: "已配置，尚未校验",
			checking: "校验中…",
			keySaved: "密钥已保存",
			keyMissing: "尚未配置密钥",
			endpoint: "完整 API 接口地址",
			jevModel: "Jev 模型名称",
			apiKey: "API 密钥（留空保留已存密钥）",
			keyKeep: "已保存，留空即可保留",
			jevTimeout: "云端请求超时（毫秒）",
			cloudHint: "云端模式将需求、结果和引用证据发送至你保存的地址；密钥保存在 Host 凭据服务。不会自动切换验收模型。",
			testJev: "校验 Jev 模型",
			testLaya: "校验 Laya 模型",
			preload: "预加载本地模型",
			localModels: "本地检查点（英文逗号分隔）",
			localTimeout: "本地请求超时（毫秒）",
			availableTools: "本地模型工具调用项",
			reconnected: "本地服务已重新连接",
			reconnectFailed: "本地服务未就绪，请检查启动器路径与错误提示",
			enableLayaNow: "启用并连接本地 Laya",
			deviceAuto: "自动选择（auto）",
			deviceCpu: "CPU",
			deviceMps: "Apple Silicon（MPS）",
			deviceCuda: "NVIDIA GPU（CUDA）",
			testPassed: "已收到有效的模型校验响应。",
			cancelTest: "取消校验",
			testSample: "仅为固定样例校验，不计入任务验收。",
			parallelTitle: "并行执行",
			parallelHint: "仅对新任务生效。导入 plan.md 后，主模型可把无依赖的执行项交给最多指定数量的 teammate 或子代理并行完成。",
			autoDelegate: "允许模型自动并行委派任务",
			maxDelegates: "最大并行委派数（1–8）",
			delegateHint: "委派不替代验收：主模型必须自己核验文件、差异与检查结果，再提交逐项与整体验收及真实证据。子代理共享工作目录，affectedPaths 不重叠只是委派之间的约定，不是文件锁。",
			budgetsTitle: "Auto-Loop 验收与预算",
			costAdvanced: "Token 与费用预算",
			ready: "已就绪",
			connecting: "连接中",
			disabled: "未启用",
			failed: "不可用",
			actualDevice: "实际设备",
			saveBudgets: "保存预算",
			saveService: "保存验收服务",
			tokens: "模型 Token 预算",
			cost: "预估费用预算（0 为不启用）",
			inputPrice: "每百万输入 Token 单价",
			outputPrice: "每百万输出 Token 单价",
			costHint: "预算与单价使用同一币种；估算只统计非缓存输入与输出 Token，不包含缓存读取。缺少用量会暂停费用受限的任务。",
			title: "Auto-Loop",
			ordinary: "普通",
			long: "Auto-Loop",
			pause: "暂停",
			resume: "继续",
			confirmAndResume: "确认计划并继续",
			awaitingPlan: "计划待确认",
			waitingResponse: "等待回应",
			end: "结束任务",
			newJob: "新建任务",
			active: "运行中",
			paused: "已暂停",
			blocked: "受阻",
			done: "已验收",
			ended: "已结束",
			idle: "待开始",
			modeLabel: "执行模式",
			open: "查看进度面板",
			loading: "读取中…",
			save: "保存",
			saved: "已保存",
			threshold: "验收阈值（%）",
			noProgress: "连续修复未通过次数",
			tools: "工具调用预算",
			assessments: "评分次数预算",
			minutes: "运行时长预算（分钟）",
			advanced: "本地验收服务",
			enabled: "启用本地 Laya",
			launcher: "启动器",
			device: "设备",
			offline: "仅使用离线缓存",
			reconnect: "重新连接",
			changes: "已验收交付物变化，需要定向复验",
			reason: "状态",
			current: "当前任务",
			service: "验收服务",
			plan: "计划",
			hint: "按会话显式开启，计划与通过记录在压缩和新回合后保留。",
			unknown: "上次动作缺少可信结果，继续前请核查真实产物。",
			ack: "我已核查不确定动作",
			enableService: "开始前请先启用并连接 Laya。",
			layaFirstUse: "独立验收已开启，但本地 Laya 未启用；首个代码任务会阻塞，请先启用并连接。",
			viewPlan: "查看计划路径",
			budget: "预算",
			budgetGlobal: "预算沿用全局设置",
			budgetWarn80: "已用 80%",
			extendBudget: "追加预算",
			extendModalHint: "追加额度立即作用于当前长任务，不会更改全局默认预算。",
			extendTools: "追加工具调用次数",
			extendMinutes: "追加运行时长（分钟）",
			extendTokens: "追加模型 Token",
			extendCost: "追加费用预算",
			extendAssessments: "追加评分次数",
			decision_deterministic: "宿主执行的检查",
			decision_model: "评审模型判定",
			decision_self: "主模型自检",
			advisoryHeading: "Laya 复核意见",
			reviewerRole: "Laya 的作用",
			reviewerAdvisory: "给复核意见",
			reviewerGate: "一票否决",
			exportReport: "导出验收报告",
			addRequirement: "补充需求",
			supplementModalHint: "补充内容将持久写入当前任务的验收要求，后续逐项与整体验收均会核对。",
			supplementPlaceholder: "输入需要补充的交付要求或约束条件…",
			supplementSave: "确认补充",
			supplementCancel: "取消",
			closeDialog: "关闭弹窗",
			confirmEndTitle: "确认结束当前 Auto-Loop 任务？",
			confirmEndDesc: "结束将停止 Auto-Loop 自循环并切回普通对话模式，已通过的验收记录仍会保留在会话历史中。",
			confirmEndAction: "结束任务",
			confirmNewTitle: "确认开启新的 Auto-Loop 任务？",
			confirmNewDesc: "当前未完成的任务及其已验收记录将归档保留，并在本会话重新建立独立预算与新计划。",
			confirmNewAction: "开启新任务",
			reportHeading: "Auto-Loop 验收报告",
			reportJobId: "任务编号",
			reportStatus: "当前状态",
			reportRoute: "分流与验收模型",
			reportElapsed: "活跃耗时",
			reportTools: "工具调用",
			reportTokens: "模型 Token",
			reportAssessments: "评估次数",
			reportAccepted: "已验收通过项",
			reportNone: "暂无已通过项",
			reportChanges: "待定向复验的交付物变更",
			reportPaths: "涉及路径",
			notifyTitle: "Auto-Loop",
			notifyPaused: "已暂停",
			notifyBlocked: "受阻",
			notifyDone: "已验收",
			confirmPlan: "执行前确认计划",
			extendSave: "确认追加",
			extendCancel: "取消",
			budgetScopeHint: "保存的预算对新任务生效；进行中的任务保留各自上限，可在任务菜单中追加。",
			jevCodeEvidence: "向云端验收发送交付物差异与检查输出",
			checksHint: "plan.md 任务可声明 checks：评分前由宿主执行的 shell 命令；失败则不调模型直接判未通过。",
			loopScope: "循环机制作用范围",
			scopeAll: "所有会话",
			scopeLong: "仅长任务模式",
			scopeHint: "精简、上下文压力、每轮步数预算与循环工具可作用于所有会话，或仅在长任务模式内生效。",
			nonCodingMode: "非代码任务处理",
			ncDirect: "直接回答",
			ncSelfCheck: "计划 + 主模型自检",
			ncIndependent: "计划 + 独立验收",
			deferHint: "对所有会话生效，不限于长任务。未加载的 MCP 工具不进入每次请求；模型通过 tool_catalog 搜索并按需开启，选择在压缩和会话恢复后保留。",
			disciplineTitle: "全局工具与额度纪律（DSH 整体调控）",
			disciplineHint: "统一调控 DSH 会话的并行组批、同轮只读复用、高上下文预警、单轮输入 Token 护栏与回复末尾运行统计；修改后立即对所有会话生效。",
			disciplineMode: "工作纪律模式",
			disciplineModeGuard: "硬护栏",
			disciplineModeAdvisory: "软引导",
			disciplineModeObserve: "仅观测",
			disciplineModeOff: "关闭",
			disciplineModeGuardHint: "强制执行单轮调用数与输入 Token 预算及会话检查点，连续无视拒绝自动终止本轮。",
			disciplineModeAdvisoryHint: "注入并行组批、高上下文预警与同轮只读复用，不硬拦截工具调用。",
			disciplineModeObserveHint: "仅记录耗时、调用轮数与上下文消耗，不注入约束规则、不拦截工具。",
			disciplineModeOffHint: "已停用全局工具与额度纪律。",
			disciplineScope: "纪律作用范围",
			disciplineScopeAll: "所有主会话（活跃长任务自动让位任务级预算）",
			disciplineScopeOrdinary: "仅普通对话会话",
			disciplineReplyStats: "在任务回复末尾附上运行统计行（⏱ 耗时 / 调用 / 上下文）",
			disciplineReadMemory: "复用本轮未变更的 read / grep / glob 结果",
			disciplineCallLimit: "单轮工具调用上限（0 为不限）",
			disciplineTurnTokens: "单轮累计输入 Token 预算（0 为关闭）",
			disciplineContextWarn: "高上下文预警阈值（Token，0 为关闭）",
			disciplineAdvanced: "会话复盘与强行止损参数（高级）",
			disciplineMinRounds: "单轮 Token 预算起效最少轮数",
			disciplineReviewAt: "触发路径复盘的会话累计调用数（0 为关闭）",
			disciplineSessionStop: "会话累计工具调用上限（0 为关闭）",
			disciplineStopAfter: "预算拒绝后允许重试步数（超限终止本轮，0 为不终止）",
			disciplineStickyEnabled: "启用本轮即时贴（执行游标 · sticky_note）",
			disciplineStickyHint: "长任务自主执行中自动启用（普通会话发消息附带 #即时贴 也可按需开启）：维护「当前 / 下一步 / 阻塞」短期游标，压缩后自动重锚、交付或超时自动清理，并在右侧驾驶舱实时可见可编辑。",
			disciplineStickyTtlMinutes: "即时贴过期时间（分钟）"
		};
		//#endregion
		//#region src/client/index.ts
		const inject = [
			"slots",
			"locale",
			"remote",
			"sidebarRightTabs",
			"sidebarRight"
		];
		async function apply(ctx) {
			let remoteAct;
			const forwardAct = async (request) => {
				if (!remoteAct) throw new Error("Long-task service is not ready yet.");
				return remoteAct(request);
			};
			apply$1(ctx, { act: forwardAct });
			registerStepActionRow(ctx);
			await ctx.remote.$mount(remoteContribution$1);
			await ctx.remote.$mount(remoteContribution);
			ctx.effect(() => ctx.locale.register("longTask", {
				en,
				zh
			}), "long task dictionaries");
			const t = ctx.locale.bind("longTask");
			ctx.inject(["remote.longTasks", "remote.laya"], (ctx) => {
				const act = async (request) => {
					const result = await ctx.remote.longTasks.request(request);
					if (!result.ok) throw new Error(result.error.message);
					return result.value;
				};
				remoteAct = act;
				const layaStatus = async () => {
					const r = await ctx.remote.laya.status();
					if (!r.ok) throw new Error(r.error.message);
					return r.value;
				};
				ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
					name: "conversation.session.header.utilities",
					id: "long-task-actions",
					order: 15,
					locale: "longTask",
					inject: (sessionId) => ({
						act,
						open: () => {
							ctx.sidebarRight.openTabIn(sessionId, TAB_KIND);
						}
					})
				}, Mode));
				const editor = new SettingsEditor({
					act,
					layaStatus,
					saveLaya: async (patch) => {
						const r = await ctx.remote.laya.save(patch);
						if (!r.ok) throw new Error(r.error.message);
						return r.value;
					},
					reconnect: async () => {
						const r = await ctx.remote.laya.reconnect();
						if (!r.ok) throw new Error(r.error.message);
						return r.value;
					}
				});
				ctx.slots.inject("settings.section", () => ctx.slots.register({
					name: "settings.section",
					id: "long-task",
					order: 30,
					label: () => t("title"),
					locale: "longTask",
					inject: () => ({ editor })
				}, Settings));
			});
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map