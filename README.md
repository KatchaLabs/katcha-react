# React Katcha Component Library

## Description

Katcha Component Library for ReactJS.

[Katcha](https://docs.katcha.eu/) is a drop-replacement for reCAPTCHA and hCaptcha that protects user privacy, rewards websites, and helps companies get their data labeled.

Sign up at [Katcha](https://docs.katcha.eu/) to get your sitekey today. You need a **sitekey** to use this library.

## Installation

You can install this library via npm with:
npm install /path/to/katcha-project/plugins/katcha-react

## Usage

The requirement for usage are the site-key prop. The component will automatically include and load the Katcha API library and append it to the body.

### Automatic Fallback URLs

The component now includes automatic fallback URL loading. If the primary widget URL fails to load, it will automatically try alternative URLs in sequence:

1. `widget.katcha.ir`
2. `widget.katcha.net`
3. `widget.katcha.co`

Each URL attempt has a configurable timeout (default: 10 seconds). You can monitor URL loading failures using the `url_failed_callback` prop and listen for full script-loading failure using `script_loading_failed_callback`.

- Basic:

```javascript
import React from "react";
import { KatchaWidget } from "katcha-react";

class YOUR_COMPONENT_NAME extends Component {
  constructor() {
    super();
    this.ArRef = React.createRef();
  }
  getToken = (token) => {
    //do something with your token.
  };
  render() {
    return (
      <div>
        <KatchaWidget
          ref={this.ArRef}
          site-key="YOUR_SITE_KEY"
          callback={this.getToken}
          theme="dark" //it's not required. Default is light
          lang="en" //it's not required. Default is fa
        />
      </div>
    );
  }
}
```

- With URL failure monitoring and custom timeout:

```javascript
import React from "react";
import { KatchaWidget } from "katcha-react";

class YOUR_COMPONENT_NAME extends Component {
  constructor() {
    super();
    this.ArRef = React.createRef();
  }

  getToken = (token) => {
    //do something with your token.
  };

  handleUrlFailure = (info) => {
    console.log(`URL failed: ${info.url}`);
    console.log(`Error: ${info.error}`);
    console.log(`Attempt ${info.attemptNumber} of ${info.totalAttempts}`);
    if (info.isLastAttempt) {
      console.log("All URLs failed to load");
    }
  };

  handleScriptLoadingFailed = (info) => {
    console.log("All fallback URLs failed");
    console.log(`Last error: ${info.error}`);
    console.log(`Tried URLs: ${info.urls.join(", ")}`);
  };

  render() {
    return (
      <div>
        <KatchaWidget
          ref={this.ArRef}
          site-key="YOUR_SITE_KEY"
          callback={this.getToken}
          timeout={15000} // 15 seconds per URL attempt
          url_failed_callback={this.handleUrlFailure}
          script_loading_failed_callback={this.handleScriptLoadingFailed}
          theme="dark"
          lang="en"
        />
      </div>
    );
  }
}
```

- Invisible:

```javascript
import React from "react";
import { KatchaWidget } from "katcha-react";

class KatchaReact extends React.Component {
  constructor() {
    super();
    this.ArRef = React.createRef();
  }
  onSuccess = (token) => {
    //do something with your token.
  };
  execute = () => {
    this.ArRef.current.execute();
  };
  reset = () => {
    this.ArRef.current.resetCaptcha();
  };
  render() {
    return (
      <div>
        <KatchaWidget
          ref={this.ArRef}
          site-key="YOUR_SITE_KEY"
          callback={this.onSuccess}
          invisible={true}
        />
        <button type="button" onClick={this.execute}>
          execute
        </button>
        <button type="button" onClick={this.reset}>
          reset
        </button>
      </div>
    );
  }
}
export default KatchaReact;
```

- Invisible with promise:

```javascript
import React from "react";
import { KatchaWidget } from "katcha-react";

class KatchaReact extends React.Component {
  constructor() {
    super();
    this.ArRef = React.createRef();
  }
  execute = () => {
    this.ArRef.current.execute().then((token) => {
      console.log(token);
    });
  };
  reset = () => {
    this.ArRef.current.resetCaptcha();
  };
  render() {
    return (
      <div>
        <KatchaWidget
          ref={this.ArRef}
          site-key="YOUR_SITE_KEY"
          invisible={true}
        />
        <button type="button" onClick={this.execute}>
          execute
        </button>
        <button type="button" onClick={this.reset}>
          reset
        </button>
      </div>
    );
  }
}
export default KatchaReact;
```

- Basic in TypeScript:

```Typescript
import React, { Component, createRef } from "react";
import { KatchaWidget, KatchaWidgetHandle } from "katcha-react";

class KatchaReact extends Component {
  ArRef = createRef<KatchaWidgetHandle>();

  getToken = (token?: string) => {
    console.log("Captcha token from callback:", token);
  };

  render() {
    return (
      <div>
        <h2>Katcha Basic Widget (Class Component)</h2>
        <KatchaWidget
          ref={this.ArRef}
          site-key="YOUR_SITE_KEY"
          callback={this.getToken}
          theme="dark"
          lang="en"
        />
      </div>
    );
  }
}

export default KatchaReact;
```

- Invisible in TypeScript:

```Typescript
import React, { useRef } from 'react';
import { KatchaWidget, KatchaWidgetHandle } from 'katcha-react';

const KatchaReact: React.FC = () => {
  const katchaRef = useRef<KatchaWidgetHandle>(null);

  const handleSuccess = (token?: string) => {
    console.log('Callback Captcha success:', token);
  };

  const triggerCaptcha = () => {
    katchaRef.current?.execute();
  };

  return (
    <div>
      <KatchaWidget
        ref={katchaRef}
        site-key="YOUR_SITE_KEY"
        callback={handleSuccess}
        invisible={true}
      />
      <button onClick={triggerCaptcha}>Trigger Captcha</button>
    </div>
  );
};

export default KatchaReact;

```

- Invisible with promise in TypeScript:

```TypeScript
import React, { useRef } from 'react';
import { KatchaWidget, KatchaWidgetHandle } from 'katcha-react';

const KatchaReact: React.FC = () => {
  const katchaRef = useRef<KatchaWidgetHandle>(null);

  const execute = async () => {
    console.log('Execute button clicked');
    try {
      const token= await katchaRef.current?.execute();
      console.log('Katcha_token:', token?.katcha_token);
      console.log('Site_key:', token?.site_key);
    } catch (err) {
      console.error('Error executing captcha:', err);
    }
  };

  const reset = () => {
    console.log('Reset button clicked');
    katchaRef.current?.resetCaptcha();
  };

  return (
    <div>
      <KatchaWidget
        ref={katchaRef}
        site-key="SITE_KEY"
        invisible={true}
        theme='dark'
      />
      <button onClick={execute}>Execute</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
};

export default KatchaReact;
```

## Props

| Name                           | Values/Type | Required | Default                              | Description                                                                                                                                                           |
| ------------------------------ | ----------- | -------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| site-key                       | string      | Yes      | -                                    | This is your sitekey, this allows you to load captcha. If you need a sitekey, please visit [Katcha](https://docs.katcha.eu/), and sign up to get your sitekey |
| domain                         | string      | NO       | `window.location.hostname`           | Whenever there is no access to `window` (Mobile enviroments) you can set domain manually                                                                              |
| invisible                      | Boolean     | NO       | False                                | This allows you to use invisible captcha for you forms                                                                                                                |
| lang                           | string      | NO       | fa                                   | This allows you to choose language by this prop. you can choose 'en' or 'fa' for english and persion language                                                         |
| theme                          | string      | NO       | light                                | This allows you to choose theme for your widget. The themes are light and dark                                                                                        |
| color                          | String      | No       | normal                               | Color of every colored element in widget and challenge.                                                                                                               |
| api_url                        | String      | No       | https://widget.katcha.eu/1/api.js | This allows you to change default widget api.                                                                                                                         |
| timeout                        | Number      | No       | 10000                                | Timeout in milliseconds for each script loading attempt. Default is 10 seconds (10000ms)                                                                              |
| url_failed_callback            | Function    | NO       | null                                 | Called when a widget URL fails to load. Receives an object with: `url` (failed URL), `error` (error message), `attemptNumber`, `totalAttempts`, and `isLastAttempt`   |
| script_loading_failed_callback | Function    | NO       | null                                 | Called when all script URLs fail to load. Receives an object with: `urls` (all attempted URLs) and `error` (last failure message)                                     |
| callback                       | Function    | NO       | null                                 | This function would be called after solving captcha                                                                                                                   |
| rendered_callback              | Function    | NO       | null                                 | This function would be called after rendering checkbox                                                                                                                |
| closed_callback                | Function    | NO       | null                                 | This function would be called after closing captcha challenge                                                                                                         |
| opened_callback                | Function    | NO       | null                                 | This function would be called after opening captcha challenge                                                                                                         |
| error_callback                 | Function    | NO       | null                                 | This function would be called after error                                                                                                                             |
| reset_callback                 | Function    | NO       | null                                 | This function would be called after reseting captcha                                                                                                                  |
| expired_callback               | Function    | NO       | null                                 | This function would be called after expiring                                                                                                                          |
| chlexpired_callback            | Function    | NO       | null                                 | This function would be called after challange expiration                                                                                                              |

## Methods

| Method         | Description                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| execute()      | Programmatically trigger a challenge request. You can use this, to load invisible captcha after trigger a button |
| close()        | Programmatically trigger a close challenge request. You can use this to close challenge container                |
| resetCaptcha() | Reset the current challenge                                                                                      |

## Error Handling

The component automatically handles script loading failures by trying fallback URLs. The `url_failed_callback` provides detailed information about each failure:

```javascript
url_failed_callback={(info) => {
  console.log(`Failed URL: ${info.url}`);
  console.log(`Reason: ${info.error}`);
  console.log(`Attempt: ${info.attemptNumber}/${info.totalAttempts}`);

  if (info.isLastAttempt) {
    // All URLs failed - show user-friendly error message
    alert('Unable to load captcha. Please check your connection.');
  }
}}
```

You can also listen when all script URLs fail:

```javascript
script_loading_failed_callback={(info) => {
  console.log(`All URLs failed. Last error: ${info.error}`);
  console.log(`Tried URLs: ${info.urls.join(", ")}`);
}}
```
