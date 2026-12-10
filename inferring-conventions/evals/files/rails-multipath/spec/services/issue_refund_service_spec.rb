require "rails_helper"

RSpec.describe IssueRefundService do
  it "creates a record" do
    attrs = attributes_for(:refund)
    expect { described_class.call(**attrs) }.to change(Refund, :count).by(1)
  end
end
