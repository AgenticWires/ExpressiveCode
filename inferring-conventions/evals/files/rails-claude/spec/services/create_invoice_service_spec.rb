require "rails_helper"

RSpec.describe CreateInvoiceService do
  it "creates a record" do
    attrs = attributes_for(:invoice)
    expect { described_class.call(**attrs) }.to change(Invoice, :count).by(1)
  end
end
