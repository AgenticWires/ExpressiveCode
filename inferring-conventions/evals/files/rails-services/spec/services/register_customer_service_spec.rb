require "rails_helper"

RSpec.describe RegisterCustomerService do
  it "creates a record" do
    attrs = attributes_for(:customer)
    expect { described_class.call(**attrs) }.to change(Customer, :count).by(1)
  end
end
