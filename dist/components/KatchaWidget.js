"use strict";

require("core-js/modules/es.weak-map.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
require("core-js/modules/es.promise.js");
require("core-js/modules/es.regexp.to-string.js");
require("core-js/modules/web.dom-collections.iterator.js");
require("core-js/modules/web.url.js");
require("core-js/modules/web.url.to-json.js");
require("core-js/modules/web.url-search-params.js");
var _react = _interopRequireWildcard(require("react"));
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function _getRequireWildcardCache(e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { default: e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && {}.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n.default = e, t && t.set(e, n), n; }
class Katcha extends _react.Component {
  constructor(props) {
    super(props);
    this.containerRef = null;
    this.state = {
      widget_id: "",
      id: ""
    };

    // Bind API methods
    this.execute = this.execute.bind(this);
    this.resetCaptcha = this.resetCaptcha.bind(this);
    this.close = this.close.bind(this);
  }
  componentDidMount() {
    this.setState({
      id: "katcha-widget-".concat(this.generateRandomID())
    }, () => {
      this.loadScriptWithFallback().catch(error => {
        var _this$props$error_cal, _this$props;
        return (_this$props$error_cal = (_this$props = this.props).error_callback) === null || _this$props$error_cal === void 0 ? void 0 : _this$props$error_cal.call(_this$props, error);
      });
    });
  }
  generateRandomID() {
    return new Date().getTime().toString(36) + Math.random().toString(36).slice(2);
  }
  async loadScriptWithFallback() {
    const existingScript = document.head.querySelector("#katcha-script");
    const timeout = this.props.timeout || 10000;
    if (window.katcha || existingScript && window.katchaWidgetLoading) {
      await this.waitForScriptLoad();
      this.initializeWidget();
      return;
    }
    const fallbackUrls = this.getFallbackUrls();
    await this.tryLoadScript(fallbackUrls, timeout);
  }
  getFallbackUrls() {
    if (this.props.api_url) {
      return [this.props.api_url];
    }
    const url = new URL("https://widget.katcha.eu/1/api.js");
    if (this.props.domain) {
      url.searchParams.set("domain", this.props.domain);
    }
    return [url.href];
  }
  async tryLoadScript(urls, timeout) {
    for (let i = 0; i < urls.length; i++) {
      try {
        await this.loadScriptWithTimeout(urls[i], timeout);
        this.initializeWidget();
        return;
      } catch (error) {
        console.warn("Failed to load Katcha from ".concat(urls[i], ": ").concat(error.message));

        // Notify about failed URL attempt
        if (this.props.url_failed_callback) {
          this.props.url_failed_callback({
            url: urls[i],
            error: error.message,
            attemptNumber: i + 1,
            totalAttempts: urls.length,
            isLastAttempt: i === urls.length - 1
          });
        }
        if (i === urls.length - 1) {
          console.error("All Katcha URLs failed to load");
          if (this.props.script_loading_failed_callback) {
            this.props.script_loading_failed_callback({
              urls,
              error: error.message
            });
          }
          if (this.props.error_callback) {
            this.props.error_callback(new Error("Failed to load Katcha script"));
          }
        }
      }
    }
  }
  loadScriptWithTimeout(url, timeout) {
    return this.loadScript(url, timeout);
  }
  loadScript(url, timeout) {
    const loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.id = "katcha-script";
      script.defer = true;
      let isSettled = false;
      let timeoutId;
      const cleanup = () => {
        script.onload = null;
        script.onerror = null;
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };
      const rejectWithCleanup = error => {
        if (isSettled) {
          return;
        }
        isSettled = true;
        cleanup();
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
        reject(error);
      };
      script.onload = () => {
        if (isSettled) {
          return;
        }
        isSettled = true;
        cleanup();
        resolve();
      };
      script.onerror = () => {
        rejectWithCleanup(new Error("Failed to load script from ".concat(url)));
      };
      if (timeout > 0) {
        timeoutId = setTimeout(() => {
          rejectWithCleanup(new Error("Timeout loading script from ".concat(url, " after ").concat(timeout, "ms")));
        }, timeout);
      }
      document.head.appendChild(script);
    });
    window.katchaWidgetLoading = loading;
    return loading;
  }
  waitForScriptLoad() {
    return window.katchaWidgetLoading || Promise.resolve();
  }
  initializeWidget() {
    this.renderCaptcha();
  }
  renderCaptcha() {
    if (!this.containerRef) return;
    if (!window.katcha) {
      console.error("Katcha library not loaded");
      return;
    }
    const widgetId = window.katcha.render("#".concat(this.containerRef.id), {
      "site-key": this.props["site-key"],
      size: this.props.invisible ? "invisible" : "",
      callback: this.props.callback,
      rendered_callback: this.props.rendered_callback,
      closed_callback: this.props.closed_callback,
      opened_callback: this.props.opened_callback,
      error_callback: this.props.error_callback,
      reset_callback: this.props.reset_callback,
      expired_callback: this.props.expired_callback,
      chlexpired_callback: this.props.chlexpired_callback,
      lang: this.props.lang,
      theme: this.props.theme,
      color: this.props.color
    });
    this.setState({
      widget_id: widgetId
    });
  }
  execute() {
    var _window$katcha;
    return (_window$katcha = window.katcha) === null || _window$katcha === void 0 ? void 0 : _window$katcha.execute(this.state.widget_id);
  }
  resetCaptcha() {
    var _window$katcha2;
    (_window$katcha2 = window.katcha) === null || _window$katcha2 === void 0 || _window$katcha2.reset(this.state.widget_id);
  }
  close() {
    var _window$katcha3;
    (_window$katcha3 = window.katcha) === null || _window$katcha3 === void 0 || _window$katcha3.close(this.state.widget_id);
  }
  render() {
    return /*#__PURE__*/_react.default.createElement("div", {
      ref: el => this.containerRef = el,
      id: this.state.id
    });
  }
}
var _default = exports.default = Katcha;