import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("MansaTrade", async function () {
  const { viem } = await network.connect();

  // I am first testing the deployment of the contract to ensure that the constructor values are set correctly.
  it("should deploy with the correct constructor values", async function () {
    const [deployer, firDiv, secDiv] = await viem.getWalletClients();

    const mansaTrade = await viem.deployContract("MansaTrade", [
      firDiv.account.address,
      secDiv.account.address,
    ]);

    const owner = await mansaTrade.read.owner();
    const firstDivider = await mansaTrade.read.fir_div();
    const secondDivider = await mansaTrade.read.sec_div();

    assert.equal(owner.toLowerCase(), deployer.account.address.toLowerCase());
    assert.equal(firstDivider.toLowerCase(), firDiv.account.address.toLowerCase());
    assert.equal(secondDivider.toLowerCase(), secDiv.account.address.toLowerCase());
  });

  // Next, I am testing the createOffer function to ensure that it correctly creates a new offer.
  it("should create a new offer", async function () {
    const [, firDiv, secDiv, seller] = await viem.getWalletClients();

    const mansaTrade = await viem.deployContract("MansaTrade", [
      firDiv.account.address,
      secDiv.account.address,
    ]);

    const offersBefore = await mansaTrade.read.getOffers();
    assert.equal(offersBefore.length, 0);

    await mansaTrade.write.createOffer(
      [
        "0x0000000000000000000000000000000000000000",
        "ETH",
        "1.00",
        "Bank Transfer",
        "0x0000000000000000000000000000000000000001",
        "Terms of the offer",
        30,
        true,
        1000n,
        100n,
        500n,
      ],
      {
        account: seller.account,
      }
    );

    const offersAfter = await mansaTrade.read.getOffers();
    assert.equal(offersAfter.length, 1);
  });

// Then, I am testing the getOfferByIndex function to ensure that it correctly retrieves the offer data.
    it("should store the correct offer data", async function () {
        const [, firDiv, secDiv, seller] = await viem.getWalletClients();

        const mansaTrade = await viem.deployContract("MansaTrade", [
        firDiv.account.address,
        secDiv.account.address,
        ]);

        await mansaTrade.write.createOffer(
        [
            "0x0000000000000000000000000000000000000000",
            "ETH",
            "1.00",
            "Bank Transfer",
            "0x0000000000000000000000000000000000000001",
            "Terms of the offer",
            30,
            true,
            1000n,
            100n,
            500n,
        ],
        {
            account: seller.account,
        }
        );

        const offer = await mansaTrade.read.getOfferByIndex([0n]);

        assert.equal(offer.owner.toLowerCase(), seller.account.address.toLowerCase());
        assert.equal(offer.token_address.toLowerCase(),"0x0000000000000000000000000000000000000000");
        assert.equal(offer.fiat, "ETH");
        assert.equal(offer.rate, "1.00");
        assert.equal(offer.payment_options, "Bank Transfer");
        assert.equal(offer.public_key, "0x0000000000000000000000000000000000000001");
        assert.equal(offer.offer_terms, "Terms of the offer");
        assert.equal(offer.token_amount, 1000n);
        assert.equal(offer.min_limit, 100n);
        assert.equal(offer.max_limit, 500n);
        assert.equal(offer.bought, 0n);
        assert.equal(offer.offer_index, 0n);
        assert.equal(offer.time_limit, 30);
        assert.equal(offer.status, true);
        assert.equal(offer.eth, true);
  });


// I am verifying that createOffer automatically creates a user record for the seller.
  it("should create a user record for the seller", async function () {
    const [, firDiv, secDiv, seller] = await viem.getWalletClients();

    const mansaTrade = await viem.deployContract("MansaTrade", [
      firDiv.account.address,
      secDiv.account.address,
    ]);

    await mansaTrade.write.createOffer(
      [
        "0x0000000000000000000000000000000000000000",
        "ETH",
        "1.00",
        "Bank Transfer",
        "0x0000000000000000000000000000000000000001",
        "Terms of the offer",
        30,
        true,
        1000n,
        100n,
        500n,
      ],
      {
        account: seller.account,
      }
    );

    const user = await mansaTrade.read.getUser([seller.account.address]);

    assert.equal(user.user_address.toLowerCase(), seller.account.address.toLowerCase());
    assert.equal(user.verified, false);
    assert.equal(user.thumbs_up, 0n);
    assert.equal(user.thumbs_down, 0n);
  });


});


