// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CrowdfundFactory {
    struct Project {
        uint256 id;
        address creator;
        string title;
        string description;
        uint256 goalAmount;   // in wei
        uint256 deadline;     // unix timestamp
        uint256 amountRaised;
        bool withdrawn;
    }

    uint256 public projectCount;
    mapping(uint256 => Project) public projects;
    mapping(uint256 => mapping(address => uint256)) public contributions;

    event ProjectCreated(uint256 indexed id, address indexed creator, string title, uint256 goal);
    event FundReceived(uint256 indexed id, address indexed investor, uint256 amount);
    event FundsWithdrawn(uint256 indexed id, address indexed creator, uint256 amount);
    event RefundIssued(uint256 indexed id, address indexed investor, uint256 amount);

    // Create a new project
    function createProject(
        string memory _title,
        string memory _description,
        uint256 _goalAmount,
        uint256 _durationInDays
    ) external {
        require(_goalAmount > 0, "Goal must be > 0");
        require(_durationInDays > 0, "Duration must be > 0");

        uint256 deadline = block.timestamp + (_durationInDays * 1 days);

        projects[projectCount] = Project({
            id: projectCount,
            creator: msg.sender,
            title: _title,
            description: _description,
            goalAmount: _goalAmount,
            deadline: deadline,
            amountRaised: 0,
            withdrawn: false
        });

        emit ProjectCreated(projectCount, msg.sender, _title, _goalAmount);
        projectCount++;
    }

    // Invest in a project
    function invest(uint256 _projectId) external payable {
        require(_projectId < projectCount, "Project does not exist");
        Project storage p = projects[_projectId];
        require(!p.withdrawn, "Project already withdrawn");
        require(block.timestamp < p.deadline, "Funding period over");
        require(msg.value > 0, "Send ETH to invest");

        p.amountRaised += msg.value;
        contributions[_projectId][msg.sender] += msg.value;

        emit FundReceived(_projectId, msg.sender, msg.value);
    }

    // Creator withdraws if goal met after deadline
    function withdraw(uint256 _projectId) external {
        require(_projectId < projectCount, "Project does not exist");
        Project storage p = projects[_projectId];
        require(msg.sender == p.creator, "Not creator");
        require(block.timestamp >= p.deadline, "Not yet ended");
        require(p.amountRaised >= p.goalAmount, "Goal not reached");
        require(!p.withdrawn, "Already withdrawn");

        p.withdrawn = true;
        uint256 amount = p.amountRaised;
        (bool ok, ) = payable(p.creator).call{value: amount}("");
        require(ok, "Transfer failed");

        emit FundsWithdrawn(_projectId, p.creator, amount);
    }

    // Investor refunds if goal not met after deadline
    function refund(uint256 _projectId) external {
        require(_projectId < projectCount, "Project does not exist");
        Project storage p = projects[_projectId];
        require(block.timestamp >= p.deadline, "Not yet ended");
        require(p.amountRaised < p.goalAmount, "Goal was reached");

        uint256 amount = contributions[_projectId][msg.sender];
        require(amount > 0, "No contribution found");

        contributions[_projectId][msg.sender] = 0;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "Refund failed");

        emit RefundIssued(_projectId, msg.sender, amount);
    }

    // Helper: get all projects as array
    function getAllProjects() external view returns (Project[] memory) {
        Project[] memory all = new Project[](projectCount);
        for (uint256 i = 0; i < projectCount; i++) {
            all[i] = projects[i];
        }
        return all;
    }
}