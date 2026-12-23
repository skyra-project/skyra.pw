# Skyra.PW [![Discord](https://discord.com/api/guilds/254360814063058944/embed.png)](https://join.skyra.pw)

[![Docker Pulls](https://img.shields.io/docker/pulls/skyrabot/skyra.pw?logo=docker&logoColor=white)](https://hub.docker.com/r/skyrabot/skyra.pw)

## Set-Up

The website is built with [SvelteKit](https://svelte.dev/docs/kit),
[Tailwind CSS](https://tailwindcss.com), and [daisyUI](https://daisyui.com).

1. Install [Node.js](https://nodejs.org) 26, or use [Volta](https://volta.sh) to
   get the right versions.
2. Install the dependencies with `yarn`.
3. Run `yarn dev` to start the development server at http://localhost:5173.

The commands page reads from Skyra's public API. To use a local Skyra instead,
copy `.env.example` to `.env` and set `SKYRA_API_URL` to its address.

Each app has its own login, and only Skyra's exists for now. It shows up when
`SESSION_SECRET` and `SKYRA_CLIENT_SECRET` are set, as `.env.example` explains.
Safari can't log in to the development server, since it needs HTTPS to keep the
cookies.

The dashboard needs routes that Skyra's API does not have yet. `yarn dev:api`
starts a stand-in for them, with made-up channels and roles.

| Command          | Description                                              |
| ---------------- | -------------------------------------------------------- |
| `yarn build`     | Builds the website into `build/`, run with `yarn start`. |
| `yarn typecheck` | Checks the types in TypeScript and Svelte files.         |
| `yarn format`    | Formats the code with Prettier.                          |

### Deployment

Every push to `main` publishes the `latest` Docker image, and every push to
`beta` publishes the `beta` one, which leaves the live website alone. The same
image works for both, configured with these variables:

| Variable              | Default                        |
| --------------------- | ------------------------------ |
| `ORIGIN`              | `https://skyra.pw`             |
| `SKYRA_API_URL`       | `https://api.skyra.pw`         |
| `SKYRA_API_SECRET`    | None, so there is no dashboard |
| `SKYRA_CLIENT_ID`     | Skyra's                        |
| `SKYRA_CLIENT_SECRET` | None, so there is no login     |
| `SESSION_SECRET`      | None, so there is no login     |

The Discord application needs `<ORIGIN>/oauth/skyra/callback` among its OAuth2
redirects. `SKYRA_API_SECRET` and `SESSION_SECRET` need at least 32 characters.
The dashboard needs `SKYRA_API_URL` to be set too, so that the secret only goes
to an address you chose. Search engines are told to leave out every `ORIGIN` but
the default one.

## Links

**Skyra links**

- [Skyra Invite Link](https://invite.skyra.pw)
- [Support Server](https://join.skyra.pw)
- [Patreon](https://donate.skyra.pw/patreon)

## Buy us some doughnuts

Skyra Project is open source and always will be, even if we don't get donations.
That said, we know there are amazing people who may still want to donate just to
show their appreciation. Thanks you very much in advance!

We accept donations through Patreon, BitCoin, Ethereum, and Litecoin. You can
use the buttons below to donate through your method of choice.

| Donate With |         QR         |                                                                  Address                                                                  |
| :---------: | :----------------: | :---------------------------------------------------------------------------------------------------------------------------------------: |
|   Patreon   | ![PatreonImage][]  |                                               [Click Here](https://donate.skyra.pw/patreon)                                               |
|   PayPal    |  ![PayPalImage][]  |                                               [Click Here](https://donate.skyra.pw/paypal)                                                |
|   BitCoin   | ![BitcoinImage][]  |         [3JNzCHMTFtxYFWBnVtDM9Tt34zFbKvdwco](bitcoin:3JNzCHMTFtxYFWBnVtDM9Tt34zFbKvdwco?amount=0.01&label=Skyra%20Discord%20Bot)          |
|  Ethereum   | ![EthereumImage][] | [0xcB5EDB76Bc9E389514F905D9680589004C00190c](ethereum:0xcB5EDB76Bc9E389514F905D9680589004C00190c?amount=0.01&label=Skyra%20Discord%20Bot) |
|  Litecoin   | ![LitecoinImage][] |         [MNVT1keYGMfGp7vWmcYjCS8ntU8LNvjnqM](litecoin:MNVT1keYGMfGp7vWmcYjCS8ntU8LNvjnqM?amount=0.01&label=Skyra%20Discord%20Bot)         |

## Contributors

Please make sure to read the [Contributing Guide][contributing] before making a
pull request.

Thank you to all the people who already contributed to Skyra Project!

<a href="https://github.com/skyra-project/skyra.pw/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=skyra-project/skyra.pw" />
</a>

[contributing]:
  https://github.com/skyra-project/.github/blob/main/.github/CONTRIBUTING.md
[patreonimage]: https://cdn.skyra.pw/gh-assets/patreon.png
[paypalimage]: https://cdn.skyra.pw/gh-assets/paypal.png
[bitcoinimage]: https://cdn.skyra.pw/gh-assets/bitcoin.png
[ethereumimage]: https://cdn.skyra.pw/gh-assets/ethereum.png
[litecoinimage]: https://cdn.skyra.pw/gh-assets/litecoin.png
