import React, { Component } from "react";

class Katcha extends Component {
  constructor(props) {
    super(props);
    this.containerRef = null;
    this.state = {
      widget_id: "",
      id: "",
    };

    // Bind API methods
    this.execute = this.execute.bind(this);
    this.resetCaptcha = this.resetCaptcha.bind(this);
    this.close = this.close.bind(this);
  }

  componentDidMount() {
    this.setID();
    this.loadScriptWithFallback();
  }

  generateRandomID() {
    return (
      new Date().getTime().toString(36) + Math.random().toString(36).slice(2)
    );
  }

  setID() {
    this.setState({ id: `katcha-widget-${this.generateRandomID()}` });
  }

  async loadScriptWithFallback() {
    const existingScript = document.head.querySelector("#katcha-script");
    const timeout = this.props.timeout || 10000;
    
    if (existingScript || window.katcha) {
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

    const domain = this.props.domain ? `?${this.props.domain}` : '';
    return [
      `https://widget.katcha.eu/1/api.js${domain}`,
      `https://widget.katcha.eu/1/api.js${domain}`,
      `https://widget.katcha.eu/1/api.js${domain}`,
    ];
  }

  async tryLoadScript(urls, timeout) {
    for (let i = 0; i < urls.length; i++) {
      try {
        await this.loadScriptWithTimeout(urls[i], timeout);
        this.initializeWidget();
        return;
      } catch (error) {
        console.warn(`Failed to load Katcha from ${urls[i]}: ${error.message}`);
        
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
              error: error.message,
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
    return new Promise((resolve, reject) => {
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

      const rejectWithCleanup = (error) => {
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
        window.katchaWidgetLoading = Promise.resolve();
        resolve();
      };

      script.onerror = () => {
        rejectWithCleanup(new Error(`Failed to load script from ${url}`));
      };

      if (timeout > 0) {
        timeoutId = setTimeout(() => {
          rejectWithCleanup(
            new Error(`Timeout loading script from ${url} after ${timeout}ms`)
          );
        }, timeout);
      }

      document.head.appendChild(script);
    });
  }

  waitForScriptLoad() {
    return window.katchaWidgetLoading || Promise.resolve();
  }

  initializeWidget() {
    this.renderCaptcha();
    this.attachEventListener();
  }

  renderCaptcha() {
    if (!window.katcha) {
      console.error("Katcha library not loaded");
      return;
    }

    const widgetId = window.katcha.render(`#${this.state.id}`, {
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
      color: this.props.color,
    });

    this.setState({ widget_id: widgetId });
  }

  attachEventListener() {
    window.addEventListener(
      `katcha-token-changed-${this.state.widget_id}`,
      (event) => {
        // Handle token change if needed
      }
    );
  }

  execute() {
    return window.katcha?.execute(this.state.widget_id);
  }

  resetCaptcha() {
    window.katcha?.reset(this.state.widget_id);
  }

  close() {
    window.katcha?.close(this.state.widget_id);
  }

  render() {
    return (
      <div 
        ref={(el) => (this.containerRef = el)} 
        id={this.state.id}
      />
    );
  }
}

export default Katcha;
