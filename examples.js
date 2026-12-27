/* Fictional menus, no customer content. */
(function (scope) {
  'use strict';
  const text = (nl, tr, en) => ({ nl, tr, en });
  function dish(art, names, details, cents, promo) {
    return { art, names, details, cents, soldOut: false, deal: promo ? { cents: promo, end: null } : null };
  }
  const burger = (...args) => dish('burger', ...args);
  const coffee = (...args) => dish('coffee', ...args);
  const examples = {
    grill: {
      version: 1, brand: 'Grill 51', location: 'Marktplein 51', theme: 'fire', focus: 1,
      items: [
        burger(text('Original smash', 'Klasik burger', 'Original smash'),
          text('Rundvlees, augurk en huissaus', 'Dana eti, turşu ve özel sos', 'Beef, pickles and house sauce'), 895),
        burger(text('Double smash', 'Çift köfteli burger', 'Double smash'),
          text('Dubbel rundvlees, cheddar en ui', 'Çift dana köfte, çedar ve soğan', 'Two beef patties, cheddar and onion'), 1195, 895),
        burger(text('Crispy chicken', 'Çıtır tavuk', 'Crispy chicken'),
          text('Krokante kip, sla en citroenmayo', 'Çıtır tavuk, marul ve limonlu mayonez', 'Crispy chicken, lettuce and lemon mayo'), 995),
        burger(text('Spicy veggie', 'Acılı sebze burger', 'Spicy veggie'),
          text('Kikkererwten, jalapeño en tahin', 'Nohut, jalapeño ve tahin', 'Chickpeas, jalapeño and tahini'), 945)
      ]
    },
    coffee: {
      version: 1, brand: 'Kop & Boon', location: 'Aan het water', theme: 'forest', focus: 2,
      items: [
        coffee(text('Espresso', 'Espresso', 'Espresso'), text('Dubbel shot', 'Çift shot', 'Double shot'), 290),
        coffee(text('Cappuccino', 'Cappuccino', 'Cappuccino'), text('Espresso met melkschuim', 'Espresso ve süt köpüğü', 'Espresso and foamed milk'), 395),
        coffee(text('Kaneellatte', 'Tarçınlı latte', 'Cinnamon latte'), text('Kaneel, espresso en havermelk', 'Tarçın, espresso ve yulaf sütü', 'Cinnamon, espresso and oat milk'), 525, 425),
        coffee(text('Chai latte', 'Chai latte', 'Chai latte'), text('Zwarte thee en specerijen', 'Siyah çay ve baharat', 'Black tea and spices'), 465),
        coffee(text('IJskoffie', 'Soğuk kahve', 'Iced coffee'), text('Koud met vanille', 'Buzlu ve vanilyalı', 'Served over ice with vanilla'), 495)
      ]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = examples;
  else scope.TTExamples = examples;
})(globalThis);
