// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AgriChain {

    // 1. Data Structures
    enum CropState { Listed, Sold, Shipped, Received }

    struct Crop {
        uint id;
        string name;
        string originLocation;
        uint price;
        uint quantityKG;
        address payable farmer;
        address customer;
        CropState state;
    }

    // 2. Storage
    uint public cropCount = 0;
    mapping(uint => Crop) public crops;

    // 3. Events (For the frontend to listen to)
    event CropListed(uint id, string name, uint price, uint quantityKG, address farmer);
    event CropPurchased(uint id, address customer);
    event CropShipped(uint id);
    event CropReceived(uint id);

    // 4. Security Modifiers
    modifier onlyFarmer(uint _id) {
        require(msg.sender == crops[_id].farmer, "Access Denied: Only the farmer can call this");
        _;
    }

    modifier onlyCustomer(uint _id) {
        require(msg.sender == crops[_id].customer, "Access Denied: Only the buyer can call this");
        _;
    }

    modifier inState(uint _id, CropState _state) {
        require(crops[_id].state == _state, "Action not allowed in current crop state");
        _;
    }

    // 5. Core Functionalities

    // Step A: Farmer lists a new crop
    function listCrop(string memory _name, string memory _originLocation, uint _price, uint _quantityKG) public {
        require(_price > 0, "Price must be greater than zero");
        require(_quantityKG > 0, "Quantity must be greater than zero");

        cropCount++;
        crops[cropCount] = Crop({
            id: cropCount,
            name: _name,
            originLocation: _originLocation,
            price: _price,
            quantityKG: _quantityKG,
            farmer: payable(msg.sender),
            customer: address(0),
            state: CropState.Listed
        });

        emit CropListed(cropCount, _name, _price, _quantityKG, msg.sender);
    }

    // Step B: Customer buys the crop (Money is held in escrow by the contract)
    function buyCrop(uint _id) public payable inState(_id, CropState.Listed) {
        Crop storage crop = crops[_id];
        
        require(msg.value == crop.price, "You must pay the exact price");
        require(msg.sender != crop.farmer, "Farmers cannot buy their own crops");

        crop.customer = msg.sender;
        crop.state = CropState.Sold;

        emit CropPurchased(_id, msg.sender);
    }

    // Step C: Farmer marks the crop as shipped
    function shipCrop(uint _id) public onlyFarmer(_id) inState(_id, CropState.Sold) {
        crops[_id].state = CropState.Shipped;
        
        emit CropShipped(_id);
    }

    // Step D: Customer receives the crop (Funds are released to the farmer)
    function receiveCrop(uint _id) public onlyCustomer(_id) inState(_id, CropState.Shipped) {
        Crop storage crop = crops[_id];
        crop.state = CropState.Received;
        
        // Release the escrow funds to the farmer
        crop.farmer.transfer(crop.price);

        emit CropReceived(_id);
    }
}